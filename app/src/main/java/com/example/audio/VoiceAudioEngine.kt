package com.example.audio

import android.annotation.SuppressLint
import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioRecord
import android.media.AudioTrack
import android.media.MediaRecorder
import android.media.ToneGenerator
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.sqrt

enum class SoundEffectCue {
    MIC_ON,
    GIFT,
    VIP_ENTRANCE,
}

data class VoiceAudioSnapshot(
    val isCapturing: Boolean = false,
    val isSpeakerMuted: Boolean = false,
    val isMonitorEnabled: Boolean = false,
    val isLanBroadcastEnabled: Boolean = false,
    val micAmplitude: Float = 0f,
    val waveform: List<Float> = List(12) { 0f },
    val hasMicPermission: Boolean = false,
)

class VoiceAudioEngine(private val context: Context) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager

    private val _state = MutableStateFlow(VoiceAudioSnapshot())
    val state: StateFlow<VoiceAudioSnapshot> = _state.asStateFlow()

    private var captureJob: Job? = null
    private var audioRecord: AudioRecord? = null
    private var monitorTrack: AudioTrack? = null

    fun setHasPermission(granted: Boolean) {
        _state.update { it.copy(hasMicPermission = granted) }
    }

    @SuppressLint("MissingPermission")
    fun startMicCapture(): Boolean {
        if (captureJob?.isActive == true) return true
        val sampleRate = 16000
        val minBuf = AudioRecord.getMinBufferSize(
            sampleRate,
            AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT,
        )
        if (minBuf <= 0) return false

        return try {
            val recorder = AudioRecord(
                MediaRecorder.AudioSource.VOICE_COMMUNICATION,
                sampleRate,
                AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT,
                minBuf * 2,
            )
            if (recorder.state != AudioRecord.STATE_INITIALIZED) {
                recorder.release()
                return false
            }
            recorder.startRecording()
            audioRecord = recorder
            _state.update { it.copy(isCapturing = true, hasMicPermission = true) }

            captureJob = scope.launch {
                val buffer = ShortArray(minBuf / 2)
                while (isActive) {
                    val read = recorder.read(buffer, 0, buffer.size)
                    if (read > 0) {
                        var sumSq = 0.0
                        for (i in 0 until read) {
                            val v = buffer[i] / 32768.0
                            sumSq += v * v
                        }
                        val rms = sqrt(sumSq / read).toFloat()
                        val amp = (rms * 4.5f).coerceIn(0f, 1f)

                        val bars = MutableList(12) { barIdx ->
                            val step = (read / 12).coerceAtLeast(1)
                            val sampleIdx = (barIdx * step).coerceAtMost(read - 1)
                            val barVal = abs(buffer[sampleIdx] / 32768f) * 3.8f
                            ((barVal + amp) * 0.5f).coerceIn(0.05f, 1f)
                        }

                        if (_state.value.isMonitorEnabled && !_state.value.isSpeakerMuted) {
                            ensureMonitorTrack(sampleRate, minBuf)
                            monitorTrack?.write(buffer, 0, read)
                        }

                        _state.update { it.copy(micAmplitude = amp, waveform = bars) }
                    }
                }
            }
            true
        } catch (_: Throwable) {
            stopMicCapture()
            false
        }
    }

    private fun ensureMonitorTrack(sampleRate: Int, minBuf: Int) {
        if (monitorTrack != null) return
        try {
            val track = AudioTrack.Builder()
                .setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build(),
                )
                .setAudioFormat(
                    AudioFormat.Builder()
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .setSampleRate(sampleRate)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build(),
                )
                .setBufferSizeInBytes(minBuf * 2)
                .setTransferMode(AudioTrack.MODE_STREAM)
                .build()
            track.play()
            monitorTrack = track
        } catch (_: Throwable) {
            monitorTrack = null
        }
    }

    fun stopMicCapture() {
        captureJob?.cancel()
        captureJob = null
        try {
            audioRecord?.stop()
        } catch (_: Throwable) {}
        try {
            audioRecord?.release()
        } catch (_: Throwable) {}
        audioRecord = null
        stopMonitorTrack()
        _state.update {
            it.copy(
                isCapturing = false,
                micAmplitude = 0f,
                waveform = List(12) { 0f },
            )
        }
    }

    private fun stopMonitorTrack() {
        try {
            monitorTrack?.stop()
        } catch (_: Throwable) {}
        try {
            monitorTrack?.release()
        } catch (_: Throwable) {}
        monitorTrack = null
    }

    fun setSpeakerMuted(muted: Boolean) {
        _state.update { it.copy(isSpeakerMuted = muted) }
        try {
            audioManager?.isSpeakerphoneOn = !muted
        } catch (_: Throwable) {}
        if (muted) stopMonitorTrack()
    }

    fun toggleMonitor(): Boolean {
        val next = !_state.value.isMonitorEnabled
        _state.update { it.copy(isMonitorEnabled = next) }
        if (!next) stopMonitorTrack()
        return next
    }

    fun setLanBroadcast(enabled: Boolean) {
        _state.update { it.copy(isLanBroadcastEnabled = enabled) }
    }

    fun playCue(cue: SoundEffectCue, enabled: Boolean) {
        if (!enabled || _state.value.isSpeakerMuted) return
        scope.launch {
            try {
                val tone = ToneGenerator(AudioManager.STREAM_MUSIC, 55)
                val code = when (cue) {
                    SoundEffectCue.MIC_ON -> ToneGenerator.TONE_PROP_BEEP
                    SoundEffectCue.GIFT -> ToneGenerator.TONE_PROP_ACK
                    SoundEffectCue.VIP_ENTRANCE -> ToneGenerator.TONE_PROP_BEEP2
                }
                tone.startTone(code, 160)
                kotlinx.coroutines.delay(200)
                tone.release()
            } catch (_: Throwable) {}
        }
    }

    fun release() {
        stopMicCapture()
    }
}
