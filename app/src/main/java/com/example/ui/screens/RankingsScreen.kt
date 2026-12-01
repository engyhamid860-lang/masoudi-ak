package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.local.SadaCatalog
import com.example.ui.SadaViewModel
import com.example.ui.components.AvatarWithFrame
import com.example.ui.components.Top3PodiumTile
import com.example.ui.components.VipBadge
import com.example.ui.theme.*

@Composable
fun RankingsScreen(
    viewModel: SadaViewModel,
    onClose: () -> Unit,
) {
    val allUsers by viewModel.allUsers.collectAsState()
    val rooms by viewModel.rooms.collectAsState()
    val giftLogs by viewModel.giftLogs.collectAsState()

    var selectedTab by remember { mutableIntStateOf(0) } // 0: الثروة, 1: الكاريزما, 2: الغرف 24س

    val wealthRank = remember(allUsers, giftLogs) { SadaCatalog.computeWealthRankings(allUsers, giftLogs) }
    val charmRank = remember(allUsers, giftLogs) { SadaCatalog.computeCharmRankings(allUsers, giftLogs) }
    val roomRank = remember(rooms, giftLogs) { SadaCatalog.computeRoom24hRankings(rooms, giftLogs) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBackground)
            .statusBarsPadding(),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
        ) {
            IconButton(onClick = onClose) {
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "رجوع", tint = TextPrimary)
            }
            Text("لوحة الصدارة", fontSize = 19.sp, fontWeight = FontWeight.Black, color = TextPrimary)
        }

        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        ) {
            listOf("👑 الثروة", "💎 الكاريزما", "🏆 الغرف 24س").forEachIndexed { idx, label ->
                val active = selectedTab == idx
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(999.dp))
                        .background(if (active) ActionBlack else PureWhiteSurface)
                        .border(1.dp, if (active) ActionBlack else SoftCreamBorder, RoundedCornerShape(999.dp))
                        .clickable { selectedTab = idx }
                        .padding(vertical = 8.dp),
                ) {
                    Text(label, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = if (active) GoldAccent else TextSecondary)
                }
            }
        }

        Spacer(Modifier.height(12.dp))

        if (selectedTab == 2) {
            LazyColumn(
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 32.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxSize(),
            ) {
                if (roomRank.isEmpty()) {
                    item { EmptyRankNotice() }
                } else {
                    itemsIndexed(roomRank, key = { _, r -> r.roomId }) { idx, item ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(PureWhiteSurface)
                                .border(1.dp, SoftCreamBorder, RoundedCornerShape(16.dp))
                                .clickable {
                                    viewModel.enterRoom(item.roomId)
                                }
                                .padding(12.dp),
                        ) {
                            Text("${idx + 1}", fontSize = 16.sp, fontWeight = FontWeight.Black, color = GoldDark, modifier = Modifier.width(28.dp))
                            AvatarWithFrame(item.roomTitle, item.avatarIndex, null, item.avatarUri, 46.dp)
                            Spacer(Modifier.width(10.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(item.roomTitle, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                                Text("المضيف: ${item.hostName}", fontSize = 11.sp, color = TextSecondary)
                            }
                            Text("🪙 ${SadaCatalog.formatCompactNumber(item.score)}", fontSize = 13.sp, fontWeight = FontWeight.Black, color = GoldDark)
                        }
                    }
                }
            }
        } else {
            val entries = if (selectedTab == 0) wealthRank else charmRank
            val scoreIcon = if (selectedTab == 0) "🪙" else "💎"

            LazyColumn(
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 32.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxSize(),
            ) {
                if (entries.isEmpty()) {
                    item { EmptyRankNotice() }
                } else {
                    item {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.Bottom,
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(
                                    Brush.verticalGradient(listOf(SoftGoldSurface, PureWhiteSurface)),
                                    RoundedCornerShape(22.dp),
                                )
                                .border(1.dp, WarmGoldBorder, RoundedCornerShape(22.dp))
                                .padding(14.dp),
                        ) {
                            Top3PodiumTile(2, entries.getOrNull(1), scoreIcon, Modifier.weight(1f)) {
                                val u = allUsers.firstOrNull { it.id == entries.getOrNull(1)?.userId }
                                if (u != null) viewModel.openUserProfileDetail(u)
                            }
                            Top3PodiumTile(1, entries.getOrNull(0), scoreIcon, Modifier.weight(1f)) {
                                val u = allUsers.firstOrNull { it.id == entries.getOrNull(0)?.userId }
                                if (u != null) viewModel.openUserProfileDetail(u)
                            }
                            Top3PodiumTile(3, entries.getOrNull(2), scoreIcon, Modifier.weight(1f)) {
                                val u = allUsers.firstOrNull { it.id == entries.getOrNull(2)?.userId }
                                if (u != null) viewModel.openUserProfileDetail(u)
                            }
                        }
                    }

                    itemsIndexed(entries.drop(3), key = { _, e -> e.userId }) { idx, item ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(PureWhiteSurface)
                                .border(1.dp, SoftCreamBorder, RoundedCornerShape(16.dp))
                                .clickable {
                                    val u = allUsers.firstOrNull { it.id == item.userId }
                                    if (u != null) viewModel.openUserProfileDetail(u)
                                }
                                .padding(12.dp),
                        ) {
                            Text("${idx + 4}", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextSecondary, modifier = Modifier.width(28.dp))
                            AvatarWithFrame(item.name, item.avatarIndex, item.frameId, item.avatarUri, 44.dp)
                            Spacer(Modifier.width(10.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text(item.name, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                                    VipBadge(item.vipLevel, compact = true)
                                }
                                Text("ID: ${item.code} • Lv.${item.level}", fontSize = 11.sp, color = TextSecondary)
                            }
                            Text("$scoreIcon ${SadaCatalog.formatCompactNumber(item.score)}", fontSize = 13.sp, fontWeight = FontWeight.Black, color = GoldDark)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun EmptyRankNotice() {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 40.dp)
            .background(PureWhiteSurface, RoundedCornerShape(20.dp))
            .border(1.dp, SoftCreamBorder, RoundedCornerShape(20.dp))
            .padding(28.dp),
    ) {
        Text("🏆", fontSize = 36.sp)
        Spacer(Modifier.height(8.dp))
        Text("لا توجد بيانات تصدر حالياً", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
    }
}
