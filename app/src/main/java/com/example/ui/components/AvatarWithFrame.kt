package com.example.ui.components

import android.graphics.BitmapFactory
import android.util.Base64
import androidx.compose.animation.core.*
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.example.data.local.SadaCatalog

@Composable
fun AvatarWithFrame(
    name: String,
    avatarIndex: Int,
    frameId: String?,
    avatarUri: String?,
    size: Dp = 52.dp,
    voiceAmplitude: Float = 0f,
    isMuted: Boolean = false,
) {
    val frameColors: List<Color>? = when (frameId) {
        "frame_gold_crown" -> listOf(Color(0xFFF5B041), Color(0xFFFFDF8E), Color(0xFFA66607))
        "frame_neon_cyber" -> listOf(Color(0xFF00E5FF), Color(0xFF2563EB), Color(0xFF00E5FF))
        "frame_emerald_phoenix" -> listOf(Color(0xFF10B981), Color(0xFF34D399), Color(0xFF065F46))
        "frame_rose_galaxy" -> listOf(Color(0xFFFF4081), Color(0xFF7C3AED), Color(0xFFF43F5E))
        "frame_imperial_dragon" -> listOf(Color(0xFF7C4DFF), Color(0xFFFFDF8E), Color(0xFFD99A1E))
        else -> null
    }

    val inf = rememberInfiniteTransition(label = "voice")
    val waveScale by inf.animateFloat(
        initialValue = 1f,
        targetValue = if (!isMuted && voiceAmplitude > 0.08f) 1.14f else 1f,
        animationSpec = infiniteRepeatable(tween(420), RepeatMode.Reverse),
        label = "waveScale",
    )

    val decodedBitmap = remember(avatarUri) {
        if (avatarUri != null && avatarUri.startsWith("data:image")) {
            try {
                val b64 = avatarUri.substringAfter("base64,")
                val bytes = Base64.decode(b64, Base64.DEFAULT)
                BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
            } catch (_: Throwable) {
                null
            }
        } else {
            null
        }
    }

    Box(contentAlignment = Alignment.Center, modifier = Modifier.size(size + 8.dp)) {
        if (!isMuted && voiceAmplitude > 0.08f) {
            Box(
                modifier = Modifier
                    .size((size + 6.dp) * waveScale)
                    .clip(CircleShape)
                    .border(2.dp, Color(0xFF10B981).copy(alpha = 0.75f), CircleShape),
            )
        }
        val ringModifier = if (frameColors != null) {
            Modifier.border(2.8.dp, Brush.sweepGradient(frameColors), CircleShape)
        } else {
            Modifier.border(1.5.dp, Color(0xFFEBD6A4), CircleShape)
        }

        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(size)
                .clip(CircleShape)
                .background(SadaCatalog.avatarPaletteColor(avatarIndex))
                .then(ringModifier),
        ) {
            when {
                decodedBitmap != null -> {
                    Image(
                        bitmap = decodedBitmap,
                        contentDescription = name,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                }
                !avatarUri.isNullOrBlank() -> {
                    AsyncImage(
                        model = avatarUri,
                        contentDescription = name,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                }
                else -> {
                    val initials = name.trim().take(2).ifEmpty { "M" }
                    Text(
                        text = initials,
                        color = Color.White,
                        fontSize = (size.value * 0.34f).sp,
                        fontWeight = FontWeight.Black,
                    )
                }
            }
        }
    }
}
