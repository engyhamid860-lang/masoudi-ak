package com.example.ui.components

import android.graphics.ImageDecoder
import android.graphics.drawable.AnimatedImageDrawable
import android.os.Build
import android.widget.ImageView
import androidx.annotation.RawRes
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.viewinterop.AndroidView

@Composable
fun AnimatedGifBackground(
    @RawRes rawResId: Int,
    modifier: Modifier = Modifier,
    scrimAlpha: Float = 0.35f,
) {
    Box(modifier = modifier.fillMaxSize()) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { ctx ->
                ImageView(ctx).apply {
                    scaleType = ImageView.ScaleType.CENTER_CROP
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                        try {
                            val source = ImageDecoder.createSource(ctx.resources, rawResId)
                            val drawable = ImageDecoder.decodeDrawable(source)
                            setImageDrawable(drawable)
                            if (drawable is AnimatedImageDrawable) {
                                drawable.repeatCount = AnimatedImageDrawable.REPEAT_INFINITE
                                drawable.start()
                            }
                        } catch (_: Throwable) {
                            setBackgroundColor(android.graphics.Color.parseColor("#0A0D18"))
                        }
                    } else {
                        setBackgroundColor(android.graphics.Color.parseColor("#0A0D18"))
                    }
                }
            },
            update = { view ->
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    val tagRes = view.tag as? Int
                    if (tagRes != rawResId) {
                        view.tag = rawResId
                        try {
                            val source = ImageDecoder.createSource(view.context.resources, rawResId)
                            val drawable = ImageDecoder.decodeDrawable(source)
                            view.setImageDrawable(drawable)
                            if (drawable is AnimatedImageDrawable) {
                                drawable.repeatCount = AnimatedImageDrawable.REPEAT_INFINITE
                                drawable.start()
                            }
                        } catch (_: Throwable) {}
                    }
                }
            },
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.Black.copy(alpha = scrimAlpha)),
        )
    }
}
