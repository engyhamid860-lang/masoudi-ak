package com.example.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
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
import com.example.ui.theme.ActionBlack
import com.example.ui.theme.GoldAccent

@Composable
fun AppBottomNavigation(viewModel: SadaViewModel) {
    val tab by viewModel.selectedTab.collectAsState()
    val overlay by viewModel.activeOverlay.collectAsState()
    val roomId by viewModel.currentRoomId.collectAsState()
    if (overlay != SubOverlay.NONE || roomId != null) return

    Box(modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp).background(Color.Transparent)) {
        Row(
            modifier = Modifier.fillMaxWidth().height(72.dp).background(ActionBlack).padding(horizontal = 24.dp),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            NavItem("الغرف", tab == MainTab.ROOMS) { viewModel.setSelectedTab(MainTab.ROOMS) }
            NavItem("الدردشة", tab == MainTab.CHAT) { viewModel.setSelectedTab(MainTab.CHAT) }
            NavItem("حسابي", tab == MainTab.PROFILE) { viewModel.setSelectedTab(MainTab.PROFILE) }
        }
    }
}

@Composable
private fun NavItem(label: String, selected: Boolean, onClick: () -> Unit) {
    Text(
        text = label,
        color = if (selected) GoldAccent else Color.White,
        fontSize = 13.sp,
        fontWeight = if (selected) FontWeight.Black else FontWeight.Medium,
        modifier = Modifier.clickable(onClick = onClick).padding(horizontal = 12.dp, vertical = 18.dp),
    )
}
