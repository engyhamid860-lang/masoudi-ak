package com.example.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun AnimatedFireworkBurstIcon(size: Dp = 28.dp) {
    val inf = rememberInfiniteTransition(label = "fw")
    val pulse by inf.animateFloat(
        initialValue = 0.7f,
        targetValue = 1.0f,
        animationSpec = infiniteRepeatable(tween(1100), RepeatMode.Reverse),
        label = "fwPulse",
    )
    Canvas(modifier = Modifier.size(size)) {
        val cx = this.size.width / 2f
        val cy = this.size.height / 2f
        val r = this.size.minDimension * 0.4f * pulse
        for (i in 0 until 8) {
            val angle = i * (Math.PI / 4.0)
            val x1 = cx + cos(angle).toFloat() * (r * 0.35f)
            val y1 = cy + sin(angle).toFloat() * (r * 0.35f)
            val x2 = cx + cos(angle).toFloat() * r
            val y2 = cy + sin(angle).toFloat() * r
            drawLine(
                color = if (i % 2 == 0) Color(0xFFFFDF8E) else Color(0xFFE6B54A),
                start = Offset(x1, y1),
                end = Offset(x2, y2),
                strokeWidth = 2.4f,
                cap = StrokeCap.Round,
            )
        }
        drawCircle(color = Color.White, radius = 2.5f, center = Offset(cx, cy))
    }
}

@Composable
fun GoogleGLogoIcon(size: Dp = 20.dp) {
    Canvas(modifier = Modifier.size(size)) {
        val stroke = Stroke(width = this.size.minDimension * 0.2f, cap = StrokeCap.Butt)
        drawArc(Color(0xFFEA4335), startAngle = -140f, sweepAngle = 95f, useCenter = false, style = stroke)
        drawArc(Color(0xFFFBBC05), startAngle = 140f, sweepAngle = 80f, useCenter = false, style = stroke)
        drawArc(Color(0xFF34A853), startAngle = 45f, sweepAngle = 95f, useCenter = false, style = stroke)
        drawArc(Color(0xFF4285F4), startAngle = -15f, sweepAngle = 60f, useCenter = false, style = stroke)
        drawLine(
            color = Color(0xFF4285F4),
            start = Offset(this.size.width * 0.52f, this.size.height * 0.5f),
            end = Offset(this.size.width * 0.9f, this.size.height * 0.5f),
            strokeWidth = this.size.minDimension * 0.2f,
        )
    }
}

@Composable
fun AnimatedGameWheelIcon(size: Dp = 100.dp) {
    Canvas(modifier = Modifier.size(size)) {
        val colors = listOf(
            Color(0xFFD99A1E), Color(0xFFE11D48), Color(0xFF0EA5E9),
            Color(0xFF10B981), Color(0xFF7C3AED), Color(0xFFF59E0B),
        )
        val sweep = 360f / colors.size
        colors.forEachIndexed { idx, c ->
            drawArc(
                color = c,
                startAngle = idx * sweep,
                sweepAngle = sweep,
                useCenter = true,
            )
        }
        drawCircle(
            color = Color(0xFFFFDF8E),
            radius = this.size.minDimension / 2f,
            style = Stroke(width = 6f),
        )
        drawCircle(color = Color(0xFF121212), radius = this.size.minDimension * 0.16f)
        drawCircle(color = Color(0xFFFFDF8E), radius = this.size.minDimension * 0.08f)
    }
}
