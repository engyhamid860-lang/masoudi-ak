package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.local.SadaCatalog
import com.example.ui.SadaViewModel
import com.example.ui.components.Coins3DStackArtwork
import com.example.ui.components.Diamonds3DPairArtwork
import com.example.ui.theme.*
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun WalletAndProfileScreen(
    viewModel: SadaViewModel,
    onClose: () -> Unit,
) {
    val user by viewModel.userProfile.collectAsState()
    val transactions by viewModel.transactions.collectAsState()

    var activeTab by remember { mutableIntStateOf(0) } // 0: شحن العملات, 1: تحويل واستبدال, 2: السجل
    var exchangeAmountText by remember { mutableStateOf("100") }
    var transferTargetCode by remember { mutableStateOf("") }
    var transferAmountText by remember { mutableStateOf("100") }

    val dateFormatter = remember { SimpleDateFormat("MM/dd HH:mm", Locale.getDefault()) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBackground)
            .statusBarsPadding(),
    ) {
        // Header
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 10.dp),
        ) {
            IconButton(onClick = onClose) {
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "رجوع", tint = TextPrimary)
            }
            Text("المحفظة والعملات", fontSize = 19.sp, fontWeight = FontWeight.Black, color = TextPrimary)
        }

        // Balance Cards
        Row(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(18.dp))
                    .background(Brush.linearGradient(listOf(Color(0xFFFFF8E6), Color(0xFFFDE7B2))))
                    .border(1.dp, WarmGoldBorder, RoundedCornerShape(18.dp))
                    .padding(14.dp),
            ) {
                Column {
                    Text("رصيد العملات", fontSize = 11.sp, color = GoldDark, fontWeight = FontWeight.Bold)
                    Text("${user?.coins ?: 0}", fontSize = 20.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                }
                Coins3DStackArtwork(40.dp)
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(18.dp))
                    .background(Brush.linearGradient(listOf(Color(0xFFF0F9FF), Color(0xFFBAE6FD))))
                    .border(1.dp, Color(0xFF7DD3FC), RoundedCornerShape(18.dp))
                    .padding(14.dp),
            ) {
                Column {
                    Text("رصيد الألماس", fontSize = 11.sp, color = Color(0xFF0369A1), fontWeight = FontWeight.Bold)
                    Text("${user?.diamonds ?: 0}", fontSize = 20.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                }
                Diamonds3DPairArtwork(40.dp)
            }
        }

        Spacer(Modifier.height(12.dp))

        // Tabs
        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        ) {
            listOf("شحن العملات", "استبدال وتحويل", "سجل العمليات").forEachIndexed { idx, label ->
                val selected = activeTab == idx
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(999.dp))
                        .background(if (selected) ActionBlack else PureWhiteSurface)
                        .border(1.dp, if (selected) ActionBlack else SoftCreamBorder, RoundedCornerShape(999.dp))
                        .clickable { activeTab = idx }
                        .padding(vertical = 8.dp),
                ) {
                    Text(
                        text = label,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (selected) GoldAccent else TextSecondary,
                    )
                }
            }
        }

        Spacer(Modifier.height(12.dp))

        LazyColumn(
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 32.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            when (activeTab) {
                0 -> {
                    item {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(SoftGoldSurface)
                                .border(1.dp, WarmGoldBorder, RoundedCornerShape(16.dp))
                                .clickable { viewModel.claimDailyCheckIn() }
                                .padding(14.dp),
                        ) {
                            Column {
                                Text("📅 مكافأة الحضور اليومية", fontSize = 14.sp, fontWeight = FontWeight.Black, color = GoldDark)
                                Text("سلسلة الحضور الحالية: ${user?.checkInStreak ?: 0} أيام", fontSize = 11.sp, color = TextMuted)
                            }
                            Text("استلام", fontSize = 12.sp, fontWeight = FontWeight.Black, color = ActionBlack)
                        }
                    }

                    items(SadaCatalog.COIN_PACKAGES, key = { it.id }) { pkg ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(18.dp))
                                .background(PureWhiteSurface)
                                .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
                                .padding(14.dp),
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Coins3DStackArtwork(38.dp)
                                Spacer(Modifier.width(12.dp))
                                Column {
                                    Text(
                                        text = "${pkg.coins} عملة + ${pkg.bonusCoins} مجاناً",
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Black,
                                        color = TextPrimary,
                                    )
                                    Text(pkg.tag, fontSize = 11.sp, color = GoldDark, fontWeight = FontWeight.Bold)
                                }
                            }
                            Button(
                                onClick = { viewModel.rechargeCoins(pkg) },
                                colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                                shape = RoundedCornerShape(999.dp),
                            ) {
                                Text(pkg.priceLabel, color = Color.White, fontWeight = FontWeight.ExtraBold)
                            }
                        }
                    }
                }
                1 -> {
                    item {
                        Column(
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(PureWhiteSurface, RoundedCornerShape(18.dp))
                                .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
                                .padding(16.dp),
                        ) {
                            Text("💎 استبدال الألماس إلى عملات (1:1)", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                            OutlinedTextField(
                                value = exchangeAmountText,
                                onValueChange = { exchangeAmountText = it },
                                label = { Text("كمية الألماس") },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth(),
                            )
                            Button(
                                onClick = {
                                    val amt = exchangeAmountText.toLongOrNull() ?: 0L
                                    viewModel.exchangeDiamondsToCoins(amt)
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = SkyAccent),
                                shape = RoundedCornerShape(999.dp),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Text("تأكيد الاستبدال", color = Color.White, fontWeight = FontWeight.Bold)
                            }
                        }
                    }

                    item {
                        Column(
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(PureWhiteSurface, RoundedCornerShape(18.dp))
                                .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
                                .padding(16.dp),
                        ) {
                            Text("🪙 تحويل عملات إلى مستخدم آخر", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                            OutlinedTextField(
                                value = transferTargetCode,
                                onValueChange = { transferTargetCode = it },
                                label = { Text("ID المستلم (6 أرقام)") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth(),
                            )
                            OutlinedTextField(
                                value = transferAmountText,
                                onValueChange = { transferAmountText = it },
                                label = { Text("المبلغ بالعملات") },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth(),
                            )
                            Button(
                                onClick = {
                                    val amt = transferAmountText.toLongOrNull() ?: 0L
                                    viewModel.transferCoinsToUser(transferTargetCode, amt)
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                                shape = RoundedCornerShape(999.dp),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Text("تحويل الآن", color = Color.White, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
                else -> {
                    if (transactions.isEmpty()) {
                        item {
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(PureWhiteSurface, RoundedCornerShape(18.dp))
                                    .padding(32.dp),
                            ) {
                                Text("لا توجد معاملات مسجلة بعد", color = TextSecondary)
                            }
                        }
                    } else {
                        items(transactions, key = { it.id }) { tx ->
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(PureWhiteSurface, RoundedCornerShape(14.dp))
                                    .border(1.dp, SoftCreamBorder, RoundedCornerShape(14.dp))
                                    .padding(12.dp),
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(tx.title, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                                    Text(dateFormatter.format(Date(tx.timestamp)), fontSize = 11.sp, color = TextSecondary)
                                }
                                val sign = if (tx.isCredit) "+" else "-"
                                val unit = if (tx.currency == "DIAMONDS") "💎" else "🪙"
                                Text(
                                    text = "$sign${tx.amount} $unit",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Black,
                                    color = if (tx.isCredit) EmeraldLive else CrimsonAccent,
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
