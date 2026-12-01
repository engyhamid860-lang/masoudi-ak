package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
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
import com.example.ui.EntranceBannerEvent
import com.example.ui.GiftBannerEvent

@Composable
fun EntranceBannerOverlay(event: EntranceBannerEvent?) {
    AnimatedVisibility(
        visible = event != null,
        enter = fadeIn() + slideInHorizontally { it },
        exit = fadeOut(),
    ) {
        if (event != null) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .padding(horizontal = 16.dp)
                    .background(
                        Brush.horizontalGradient(listOf(Color(0xFF3E2707), Color(0xFFD99A1E))),
                        RoundedCornerShape(999.dp),
                    )
                    .border(1.5.dp, Color(0xFFFFDF8E), RoundedCornerShape(999.dp))
                    .padding(horizontal = 14.dp, vertical = 6.dp),
            ) {
                Text(
                    text = if (event.vehicleName != null) {
                        "🚗 ${event.userName} دخل بمركبة ${event.vehicleName}!"
                    } else {
                        "👑 رحبوا بوصول ${event.userName} (VIP${event.vipLevel})!"
                    },
                    color = Color.White,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.ExtraBold,
                )
            }
        }
    }
}

@Composable
fun GiftBannerOverlay(event: GiftBannerEvent?) {
    AnimatedVisibility(visible = event != null, enter = fadeIn(), exit = fadeOut()) {
        if (event != null) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .background(
                        Brush.horizontalGradient(listOf(Color(0xFF9F1239), Color(0xFFD99A1E))),
                        RoundedCornerShape(999.dp),
                    )
                    .border(1.dp, Color(0xFFFFDF8E), RoundedCornerShape(999.dp))
                    .padding(horizontal = 14.dp, vertical = 5.dp),
            ) {
                Text(
                    text = "${event.giftEmoji} ${event.senderName} أهدى ${event.recipientName} ${event.giftName} x${event.quantity}",
                    color = Color.White,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.ExtraBold,
                )
            }
        }
    }
}

@Composable
fun GiftStageOverlay(event: GiftBannerEvent?) {
    if (event == null) return
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .background(Color.Black.copy(alpha = 0.65f), RoundedCornerShape(24.dp))
            .border(1.5.dp, Color(0xFFFFDF8E), RoundedCornerShape(24.dp))
            .padding(horizontal = 24.dp, vertical = 14.dp),
    ) {
        Text(text = event.giftEmoji, fontSize = 44.sp)
        Spacer(Modifier.height(4.dp))
        Text(
            text = "${event.giftName} x${event.quantity}",
            color = Color(0xFFFFDF8E),
            fontSize = 15.sp,
            fontWeight = FontWeight.Black,
        )
        Text(
            text = "من ${event.senderName} إلى ${event.recipientName}",
            color = Color.White,
            fontSize = 11.sp,
        )
    }
}
