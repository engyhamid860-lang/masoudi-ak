package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.local.SadaCatalog

@Composable
fun VipBadge(vipLevel: Int, compact: Boolean = false) {
    if (vipLevel <= 0) return
    val baseColor = SadaCatalog.vipColorForLevel(vipLevel)
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .background(
                brush = Brush.horizontalGradient(listOf(baseColor, baseColor.copy(alpha = 0.72f))),
                shape = RoundedCornerShape(999.dp),
            )
            .border(1.dp, Color(0xFFFFDF8E).copy(alpha = 0.8f), RoundedCornerShape(999.dp))
            .padding(horizontal = if (compact) 6.dp else 8.dp, vertical = if (compact) 2.dp else 3.dp),
    ) {
        Text(
            text = "VIP$vipLevel",
            color = Color.White,
            fontSize = if (compact) 9.sp else 10.sp,
            fontWeight = FontWeight.Black,
        )
    }
}
