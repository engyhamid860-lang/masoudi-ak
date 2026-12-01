package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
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
import com.example.data.local.StoreItemEntity
import com.example.ui.SadaViewModel
import com.example.ui.components.AvatarWithFrame
import com.example.ui.components.VipBadge
import com.example.ui.theme.*

@Composable
fun StoreAndVipScreen(
    viewModel: SadaViewModel,
    initialTab: Int = 0,
    onClose: () -> Unit,
) {
    val user by viewModel.userProfile.collectAsState()
    val storeItems by viewModel.storeItems.collectAsState()
    val ownedItems by viewModel.ownedItems.collectAsState()

    var selectedTab by remember(initialTab) { mutableIntStateOf(initialTab) } // 0: المتجر, 1: VIP
    var storeCategory by remember { mutableStateOf("FRAME") } // FRAME | VEHICLE
    var selectedVipLevel by remember { mutableIntStateOf((user?.vipLevel ?: 0).coerceIn(1, 5)) }

    val isVipTab = selectedTab == 1
    val bgColor = if (isVipTab) Color(0xFF0E0F14) else CreamBackground
    val headerTextColor = if (isVipTab) GoldAccent else TextPrimary

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(bgColor)
            .statusBarsPadding(),
    ) {
        // Top Bar
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onClose) {
                    Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "رجوع", tint = headerTextColor)
                }
                Text(
                    text = if (isVipTab) "مركز كبار الشخصيات VIP" else "متجر Masoudi",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Black,
                    color = headerTextColor,
                )
            }
            Box(
                modifier = Modifier
                    .background(if (isVipTab) Color(0xFF1E1F28) else PureWhiteSurface, RoundedCornerShape(999.dp))
                    .border(1.dp, if (isVipTab) GoldDark else SoftCreamBorder, RoundedCornerShape(999.dp))
                    .padding(horizontal = 12.dp, vertical = 5.dp),
            ) {
                Text(
                    text = "🪙 ${SadaCatalog.formatCompactNumber(user?.coins ?: 0L)}",
                    color = if (isVipTab) GoldAccent else TextPrimary,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Black,
                )
            }
        }

        // Main Switcher: المتجر | VIP
        Row(
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        ) {
            listOf("🛍️ المتجر", "👑 عضوية VIP").forEachIndexed { idx, label ->
                val active = selectedTab == idx
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(999.dp))
                        .background(
                            when {
                                active && isVipTab -> Brush.horizontalGradient(listOf(GoldAccent, GoldPrimary))
                                active -> Brush.horizontalGradient(listOf(ActionBlack, ActionBlack))
                                isVipTab -> Brush.horizontalGradient(listOf(Color(0xFF1A1B23), Color(0xFF1A1B23)))
                                else -> Brush.horizontalGradient(listOf(PureWhiteSurface, PureWhiteSurface))
                            },
                        )
                        .border(1.dp, if (isVipTab) GoldDark.copy(alpha = 0.5f) else SoftCreamBorder, RoundedCornerShape(999.dp))
                        .clickable { selectedTab = idx }
                        .padding(vertical = 9.dp),
                ) {
                    Text(
                        text = label,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = when {
                            active && isVipTab -> ActionBlack
                            active -> GoldAccent
                            isVipTab -> Color.White.copy(alpha = 0.75f)
                            else -> TextSecondary
                        },
                    )
                }
            }
        }

        Spacer(Modifier.height(12.dp))

        if (isVipTab) {
            val tier = SadaCatalog.VIP_TIERS.first { it.level == selectedVipLevel }
            val currentVip = user?.vipLevel ?: 0

            Column(modifier = Modifier.fillMaxSize()) {
                LazyColumn(
                    contentPadding = PaddingValues(horizontal = 16.dp, vertical = 6.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                    modifier = Modifier.weight(1f),
                ) {
                    // VIP Level Tabs 1..5
                    item {
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(SadaCatalog.VIP_TIERS, key = { it.id }) { item ->
                                val selected = item.level == selectedVipLevel
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(999.dp))
                                        .background(if (selected) Color(item.colorHex) else Color(0xFF1A1C24))
                                        .border(1.dp, if (selected) GoldAccent else Color(0xFF2D303E), RoundedCornerShape(999.dp))
                                        .clickable { selectedVipLevel = item.level }
                                        .padding(horizontal = 16.dp, vertical = 8.dp),
                                ) {
                                    Text(
                                        text = item.badgeLabel,
                                        color = if (selected) Color.White else Color.White.copy(alpha = 0.7f),
                                        fontWeight = FontWeight.Black,
                                        fontSize = 13.sp,
                                    )
                                }
                            }
                        }
                    }

                    // VIP Showcase Card
                    item {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(24.dp))
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color(0xFF231D14), Color(0xFF14151D)),
                                    ),
                                )
                                .border(1.5.dp, Color(tier.colorHex), RoundedCornerShape(24.dp))
                                .padding(20.dp),
                        ) {
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .size(72.dp)
                                    .clip(CircleShape)
                                    .background(Color(tier.colorHex).copy(alpha = 0.22f))
                                    .border(2.dp, Color(tier.colorHex), CircleShape),
                            ) {
                                Text("👑", fontSize = 36.sp)
                            }
                            Text(tier.name, color = GoldAccent, fontSize = 20.sp, fontWeight = FontWeight.Black)
                            VipBadge(tier.level)
                            Text(
                                text = "خصم ${tier.giftDiscountPercent}% على جميع الهدايا",
                                color = Color.White.copy(alpha = 0.9f),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                            )
                        }
                    }

                    // Privileges
                    item {
                        Text("امتيازات ${tier.badgeLabel}", color = GoldAccent, fontSize = 15.sp, fontWeight = FontWeight.Black)
                    }
                    items(tier.perks) { perk ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(Color(0xFF171922), RoundedCornerShape(14.dp))
                                .border(1.dp, Color(0xFF2A2D3B), RoundedCornerShape(14.dp))
                                .padding(14.dp),
                        ) {
                            Text("✦", color = GoldAccent, fontSize = 14.sp)
                            Spacer(Modifier.width(10.dp))
                            Text(perk, color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }

                // Bottom Activation Bar
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xFF161821))
                        .border(1.dp, Color(0xFF2A2D3B))
                        .navigationBarsPadding()
                        .padding(horizontal = 18.dp, vertical = 14.dp),
                ) {
                    Column {
                        Text("سعر التفعيل الشهري", color = Color.White.copy(alpha = 0.65f), fontSize = 11.sp)
                        Text("🪙 ${tier.priceCoins} عملة", color = GoldAccent, fontSize = 17.sp, fontWeight = FontWeight.Black)
                    }
                    Button(
                        onClick = { viewModel.upgradeVip(tier.level) },
                        enabled = currentVip < tier.level,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = GoldPrimary,
                            disabledContainerColor = Color(0xFF2D303E),
                        ),
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.height(46.dp),
                    ) {
                        Text(
                            text = if (currentVip >= tier.level) "مفعّلة ✓" else "تفعيل الآن",
                            color = Color.White,
                            fontWeight = FontWeight.Black,
                        )
                    }
                }
            }
        } else {
            // Store Items
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
            ) {
                listOf("FRAME" to "الإطارات الملكية", "VEHICLE" to "مركبات الدخولية").forEach { (cat, label) ->
                    val active = storeCategory == cat
                    FilterChip(
                        selected = active,
                        onClick = { storeCategory = cat },
                        label = { Text(label, fontWeight = FontWeight.Bold) },
                        modifier = Modifier.weight(1f),
                    )
                }
            }

            Spacer(Modifier.height(8.dp))

            val filtered = storeItems.filter { it.category == storeCategory }
            LazyColumn(
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 32.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxSize(),
            ) {
                items(filtered, key = { it.id }) { item ->
                    val owned = ownedItems.firstOrNull { it.itemId == item.id }
                    StoreItemCard(
                        item = item,
                        userName = user?.displayName ?: "M",
                        userAvatarIndex = user?.avatarIndex ?: 0,
                        userAvatarUri = user?.avatarUri,
                        isOwned = owned != null,
                        isEquipped = owned?.isEquipped == true,
                        onBuy = { viewModel.buyStoreItem(item) },
                        onEquip = { viewModel.equipStoreItem(item) },
                    )
                }
            }
        }
    }
}

@Composable
private fun StoreItemCard(
    item: StoreItemEntity,
    userName: String,
    userAvatarIndex: Int,
    userAvatarUri: String?,
    isOwned: Boolean,
    isEquipped: Boolean,
    onBuy: () -> Unit,
    onEquip: () -> Unit,
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .background(PureWhiteSurface, RoundedCornerShape(18.dp))
            .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
            .padding(14.dp),
    ) {
        if (item.category == "FRAME") {
            AvatarWithFrame(userName, userAvatarIndex, item.id, userAvatarUri, 54.dp)
        } else {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(58.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(SoftGoldSurface)
                    .border(1.dp, WarmGoldBorder, RoundedCornerShape(16.dp)),
            ) {
                Text("🏎️", fontSize = 28.sp)
            }
        }
        Spacer(Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(item.name, fontSize = 14.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                Box(
                    modifier = Modifier
                        .background(SoftGoldSurface, RoundedCornerShape(999.dp))
                        .padding(horizontal = 6.dp, vertical = 2.dp),
                ) {
                    Text(item.badgeText, fontSize = 10.sp, color = GoldDark, fontWeight = FontWeight.Bold)
                }
            }
            Spacer(Modifier.height(2.dp))
            Text(item.description, fontSize = 11.sp, color = TextSecondary)
            Spacer(Modifier.height(4.dp))
            Text("🪙 ${item.priceCoins} عملة / ${item.durationDays} يوم", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = GoldDark)
        }
        Spacer(Modifier.width(8.dp))
        when {
            isEquipped -> {
                OutlinedButton(onClick = {}, enabled = false, shape = RoundedCornerShape(999.dp)) {
                    Text("مجهّز ✓", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
            isOwned -> {
                Button(
                    onClick = onEquip,
                    colors = ButtonDefaults.buttonColors(containerColor = ActionBlack),
                    shape = RoundedCornerShape(999.dp),
                ) {
                    Text("تجهيز", color = GoldAccent, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
            else -> {
                Button(
                    onClick = onBuy,
                    colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                    shape = RoundedCornerShape(999.dp),
                ) {
                    Text("شراء", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}
