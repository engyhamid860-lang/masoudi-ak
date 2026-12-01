package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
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
import com.example.ui.SubOverlay
import com.example.ui.components.*
import com.example.ui.theme.*

@Composable
fun AccountHubScreen(viewModel: SadaViewModel) {
    val user by viewModel.userProfile.collectAsState()
    val rooms by viewModel.rooms.collectAsState()
    val myRoomsCount = rooms.count { it.ownerId == user?.id }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBackground),
    ) {
        GoldenHeaderBackdrop(height = 240.dp)

        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp)
                .padding(top = 14.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            if (user != null) {
                val u = user!!
                // Top Profile Row
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { viewModel.openUserProfileDetail(u) }
                        .padding(vertical = 6.dp),
                ) {
                    AvatarWithFrame(u.displayName, u.avatarIndex, u.equippedFrameId, u.avatarUri, 66.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(u.displayName, fontSize = 18.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                            GenderPillBadge(u.gender)
                            VipBadge(u.vipLevel, compact = true)
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                text = "ID: ${u.userCode}",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = TextSecondary,
                            )
                            WealthLevelCrestBadge(u.wealthLevel)
                            CharmLevelCrestBadge(u.charmLevel)
                        }
                    }
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.KeyboardArrowLeft,
                        contentDescription = "عرض الملف الشخصي",
                        tint = TextPrimary,
                    )
                }

                // 4-col Stats Row
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(PureWhiteSurface.copy(alpha = 0.85f), RoundedCornerShape(18.dp))
                        .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
                        .padding(vertical = 12.dp),
                ) {
                    HubStatCell(u.friendsCount.toString(), "الأصدقاء", Modifier.weight(1f))
                    HubStatCell(u.followersCount.toString(), "المتابعون", Modifier.weight(1f))
                    HubStatCell(u.followingCount.toString(), "تتابعهم", Modifier.weight(1f))
                    HubStatCell(myRoomsCount.toString(), "غرفي", Modifier.weight(1f))
                }

                // Dark-Gold VIP Banner
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(18.dp))
                        .background(Brush.horizontalGradient(listOf(Color(0xFF17140F), Color(0xFF3E2D0F), Color(0xFFB57B14))))
                        .border(1.dp, WarmGoldBorder, RoundedCornerShape(18.dp))
                        .clickable { viewModel.openStoreOverlay(1) }
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                ) {
                    Column {
                        Text(
                            text = if (u.vipLevel > 0) "👑 عضوية VIP${u.vipLevel} مفعّلة" else "👑 نادي كبار الشخصيات VIP",
                            color = GoldAccent,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Black,
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "امتيازات حصرية ودخوليات ملكية وخصومات الهدايا",
                            color = Color.White.copy(alpha = 0.85f),
                            fontSize = 11.sp,
                        )
                    }
                    Box(
                        modifier = Modifier
                            .background(Brush.horizontalGradient(listOf(GoldAccent, GoldPrimary)), RoundedCornerShape(999.dp))
                            .padding(horizontal = 14.dp, vertical = 7.dp),
                    ) {
                        Text(
                            text = if (u.vipLevel > 0) "ترقية" else "انضم الآن",
                            color = ActionBlack,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Black,
                        )
                    }
                }

                // Dual Coins & Diamonds Cards
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(18.dp))
                            .background(Brush.linearGradient(listOf(Color(0xFFFFF8E6), Color(0xFFFDE7B2))))
                            .border(1.dp, WarmGoldBorder, RoundedCornerShape(18.dp))
                            .clickable { viewModel.setActiveOverlay(SubOverlay.WALLET) }
                            .padding(14.dp),
                    ) {
                        Column {
                            Text("العملات", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = GoldDark)
                            Spacer(Modifier.height(2.dp))
                            Text(
                                text = SadaCatalog.formatCompactNumber(u.coins),
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Black,
                                color = TextPrimary,
                            )
                        }
                        Coins3DStackArtwork(size = 44.dp)
                    }

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(18.dp))
                            .background(Brush.linearGradient(listOf(Color(0xFFF0F9FF), Color(0xFFBAE6FD))))
                            .border(1.dp, Color(0xFF7DD3FC), RoundedCornerShape(18.dp))
                            .clickable { viewModel.setActiveOverlay(SubOverlay.WALLET) }
                            .padding(14.dp),
                    ) {
                        Column {
                            Text("الألماس", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0369A1))
                            Spacer(Modifier.height(2.dp))
                            Text(
                                text = SadaCatalog.formatCompactNumber(u.diamonds),
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Black,
                                color = TextPrimary,
                            )
                        }
                        Diamonds3DPairArtwork(size = 44.dp)
                    }
                }

                // 3x3 Services Grid
                val gridItems = listOf(
                    Triple("المحفظة", Sada3DIconType.WALLET) { viewModel.setActiveOverlay(SubOverlay.WALLET) },
                    Triple("VIP", Sada3DIconType.VIP) { viewModel.openStoreOverlay(1) },
                    Triple("المتجر", Sada3DIconType.STORE) { viewModel.openStoreOverlay(0) },
                    Triple("الوكالة", Sada3DIconType.AGENCY) { viewModel.setActiveOverlay(SubOverlay.AGENCY) },
                    Triple("العائلة", Sada3DIconType.FAMILY) { viewModel.setActiveOverlay(SubOverlay.FAMILY) },
                    Triple("CP الشريك", Sada3DIconType.CP) { viewModel.setActiveOverlay(SubOverlay.CP) },
                    Triple("الصدارة", Sada3DIconType.RANKINGS) { viewModel.setActiveOverlay(SubOverlay.RANKINGS) },
                    Triple("البحث", Sada3DIconType.SEARCH) { viewModel.setActiveOverlay(SubOverlay.SEARCH) },
                    Triple("الإعدادات", Sada3DIconType.SETTINGS) { viewModel.setActiveOverlay(SubOverlay.SETTINGS) },
                )

                Column(
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(PureWhiteSurface, RoundedCornerShape(22.dp))
                        .border(1.dp, SoftCreamBorder, RoundedCornerShape(22.dp))
                        .padding(16.dp),
                ) {
                    gridItems.chunked(3).forEach { rowItems ->
                        Row(modifier = Modifier.fillMaxWidth()) {
                            rowItems.forEach { (title, iconType, action) ->
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(14.dp))
                                        .clickable(onClick = action)
                                        .padding(vertical = 8.dp),
                                ) {
                                    Sada3DSquircleIcon(type = iconType, size = 46.dp)
                                    Spacer(Modifier.height(6.dp))
                                    Text(
                                        text = title,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = TextPrimary,
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun HubStatCell(value: String, label: String, modifier: Modifier = Modifier) {
    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = modifier) {
        Text(value, fontSize = 16.sp, fontWeight = FontWeight.Black, color = TextPrimary)
        Text(label, fontSize = 11.sp, color = TextSecondary)
    }
}
