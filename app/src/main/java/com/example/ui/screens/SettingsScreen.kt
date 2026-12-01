package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Material3
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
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
import com.example.ui.SadaViewModel
import com.example.ui.theme.ActionBlack
import com.example.ui.theme.CreamBackground
import com.example.ui.theme.GoldAccent
import com.example.ui.theme.GoldPrimary
import com.example.ui.theme.TextPrimary

@Composable
fun SettingsScreen(viewModel: SadaViewModel, onClose: () -> Unit) {
    val user by viewModel.userProfile.collectAsState()

    Surface(modifier = Modifier.fillMaxSize(), color = CreamBackground) {
        Column(
            modifier = Modifier.fillMaxSize().padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(18.dp),
        ) {
            Text("الإعدادات", fontSize = 22.sp, fontWeight = FontWeight.Black, color = TextPrimary)
            SettingSwitch("المؤثرات عند الدخول والهدايا", user?.showEntryAndGiftEffects == true) {
                viewModel.updateSettings(showEntryAndGiftEffects = it)
            }
            SettingSwitch("مؤثرات مقاعد المايك", user?.showMicSeatEffects == true) {
                viewModel.updateSettings(showMicSeatEffects = it)
            }
            SettingSwitch("إخفاء رسائل الغرفة", user?.hideRoomChatText == true) {
                viewModel.updateSettings(hideRoomChatText = it)
            }
            SettingSwitch("الإشعارات", user?.notificationsEnabled == true) {
                viewModel.updateSettings(notificationsEnabled = it)
            }
            SettingSwitch("المؤثرات الصوتية", user?.soundEffectsEnabled == true) {
                viewModel.updateSettings(soundEffectsEnabled = it)
            }
            Button(
                onClick = {
                    viewModel.signOut()
                    onClose()
                },
                colors = ButtonDefaults.buttonColors(containerColor = ActionBlack),
                shape = RoundedCornerShape(999.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text("تسجيل الخروج", color = GoldAccent, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun SettingSwitch(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, color = TextPrimary, fontWeight = FontWeight.SemiBold)
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}
