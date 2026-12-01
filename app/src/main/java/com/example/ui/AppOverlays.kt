package com.example.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.components.EntranceBannerOverlay
import com.example.ui.components.GiftBannerOverlay
import com.example.ui.components.GiftStageOverlay

@Composable
fun AppOverlays(viewModel: SadaViewModel) {
    val entrance by viewModel.entranceBanner.collectAsState()
    val gift by viewModel.giftBanner.collectAsState()
    val message by viewModel.snackbarMessage.collectAsState()
    val currentRoom by viewModel.currentRoomId.collectAsState()

    Box(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier.align(Alignment.TopCenter).padding(top = 52.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            EntranceBannerOverlay(entrance)
            GiftBannerOverlay(gift)
        }

        if (gift != null && currentRoom != null) {
            Box(modifier = Modifier.align(Alignment.Center)) {
                GiftStageOverlay(gift)
            }
        }

        message?.let { text ->
            Text(
                text = text,
                color = Color.White,
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 92.dp)
                    .background(Color(0xE6222222), RoundedCornerShape(16.dp))
                    .clickable { viewModel.dismissSnackbar() }
                    .padding(horizontal = 18.dp, vertical = 12.dp),
            )
        }
    }
}
