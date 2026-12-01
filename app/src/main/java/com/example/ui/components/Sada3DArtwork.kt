package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.local.RankingEntry
import com.example.data.local.SadaCatalog

enum class Sada3DIconType {
    WALLET, VIP, STORE, AGENCY, FAMILY, CP, RANKINGS, SEARCH, SETTINGS
}

@Composable
fun GoldenHeaderBackdrop(height: Dp = 220.dp) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(height)
            .background(
                Brush.verticalGradient(
                    listOf(
                        Color(0xFFCFE6FF),
                        Color(0xFFEAF3FF),
                        Color(0xFFFFF5DB),
                        Color(0xFFFAF7F0),
                    ),
                ),
            ),
    )
}

@Composable
fun Sada3DSquircleIcon(type: Sada3DIconType, size: Dp = 44.dp) {
    val (fromColor, toColor, symbol) = when (type) {
        Sada3DIconType.WALLET -> Triple(Color(0xFFFBBF24), Color(0xFFB45309), "🪙")
        Sada3DIconType.VIP -> Triple(Color(0xFF8B5CF6), Color(0xFF4C1D95), "👑")
        Sada3DIconType.STORE -> Triple(Color(0xFF38BDF8), Color(0xFF0369A1), "🛍️")
        Sada3DIconType.AGENCY -> Triple(Color(0xFF2DD4BF), Color(0xFF0F766E), "🛡️")
        Sada3DIconType.FAMILY -> Triple(Color(0xFF34D399), Color(0xFF047857), "🏰")
        Sada3DIconType.CP -> Triple(Color(0xFFFB7185), Color(0xFFBE123C), "💞")
        Sada3DIconType.RANKINGS -> Triple(Color(0xFFF59E0B), Color(0xFFD97706), "🏆")
        Sada3DIconType.SEARCH -> Triple(Color(0xFF60A5FA), Color(0xFF1D4ED8), "🔍")
        Sada3DIconType.SETTINGS -> Triple(Color(0xFF94A3B8), Color(0xFF334155), "⚙️")
    }
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(size)
            .clip(RoundedCornerShape(14.dp))
            .background(Brush.linearGradient(listOf(fromColor, toColor)))
            .border(1.dp, Color.White.copy(alpha = 0.65f), RoundedCornerShape(14.dp)),
    ) {
        Text(text = symbol, fontSize = (size.value * 0.45f).sp)
    }
}

@Composable
fun Coins3DStackArtwork(size: Dp = 46.dp) {
    Canvas(modifier = Modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height
        drawCircle(Color(0xFFB45309), radius = w * 0.30f, center = Offset(w * 0.64f, h * 0.58f))
        drawCircle(Color(0xFFF59E0B), radius = w * 0.28f, center = Offset(w * 0.64f, h * 0.54f))
        drawCircle(Color(0xFFB45309), radius = w * 0.30f, center = Offset(w * 0.38f, h * 0.44f))
        drawCircle(
            brush = Brush.linearGradient(listOf(Color(0xFFFEF08A), Color(0xFFF59E0B))),
            radius = w * 0.28f,
            center = Offset(w * 0.38f, h * 0.40f),
        )
    }
}

@Composable
fun Diamonds3DPairArtwork(size: Dp = 46.dp) {
    Canvas(modifier = Modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height
        val path = Path().apply {
            moveTo(w * 0.32f, h * 0.18f)
            lineTo(w * 0.68f, h * 0.18f)
            lineTo(w * 0.84f, h * 0.38f)
            lineTo(w * 0.50f, h * 0.82f)
            lineTo(w * 0.16f, h * 0.38f)
            close()
        }
        drawPath(path, brush = Brush.linearGradient(listOf(Color(0xFFE0F2FE), Color(0xFF38BDF8), Color(0xFF0284C7))))
    }
}

@Composable
fun GenderPillBadge(gender: String) {
    val isFemale = gender == "F"
    Box(
        modifier = Modifier
            .background(if (isFemale) Color(0xFFE11D48) else Color(0xFF2596F3), RoundedCornerShape(999.dp))
            .padding(horizontal = 8.dp, vertical = 2.dp),
    ) {
        Text(
            text = if (isFemale) "♀ أنثى" else "♂ ذكر",
            color = Color.White,
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
        )
    }
}

@Composable
fun WealthLevelCrestBadge(level: Int) {
    Box(
        modifier = Modifier
            .background(Brush.horizontalGradient(listOf(Color(0xFF065F46), Color(0xFF059669))), RoundedCornerShape(999.dp))
            .border(1.dp, Color(0xFF34D399), RoundedCornerShape(999.dp))
            .padding(horizontal = 8.dp, vertical = 2.dp),
    ) {
        Text("👑 Lv.$level", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.ExtraBold)
    }
}

@Composable
fun CharmLevelCrestBadge(level: Int) {
    Box(
        modifier = Modifier
            .background(Brush.horizontalGradient(listOf(Color(0xFF9F1239), Color(0xFFE11D48))), RoundedCornerShape(999.dp))
            .border(1.dp, Color(0xFFFDA4AF), RoundedCornerShape(999.dp))
            .padding(horizontal = 8.dp, vertical = 2.dp),
    ) {
        Text("💎 Lv.$level", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.ExtraBold)
    }
}

@Composable
fun WealthAndCharismaProgressCard(totalCoinsSpent: Long, totalDiamondsEarned: Long) {
    val wLvl = SadaCatalog.calculateLevelFromTotalCoins(totalCoinsSpent)
    val wProg = SadaCatalog.progressInCurrentLevel(totalCoinsSpent)
    val wRem = SadaCatalog.coinsNeededForNextLevel(totalCoinsSpent)

    val cLvl = SadaCatalog.calculateLevelFromTotalCoins(totalDiamondsEarned)
    val cProg = SadaCatalog.progressInCurrentLevel(totalDiamondsEarned)
    val cRem = SadaCatalog.coinsNeededForNextLevel(totalDiamondsEarned)

    Column(
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier
            .fillMaxWidth()
            .background(Color.White, RoundedCornerShape(18.dp))
            .border(1.dp, Color(0xFFE6E2D8), RoundedCornerShape(18.dp))
            .padding(14.dp),
    ) {
        SadaLevelBar("👑 مستوى الثروة Lv.$wLvl", totalCoinsSpent, wProg, wRem, Color(0xFFD99A1E))
        Box(modifier = Modifier.fillMaxWidth().height(1.dp).background(Color(0xFFF1E6CA)))
        SadaLevelBar("💎 مستوى الكاريزما Lv.$cLvl", totalDiamondsEarned, cProg, cRem, Color(0xFFE11D48))
    }
}

@Composable
fun SadaLevelBar(label: String, points: Long, progress: Float, remaining: Long, barColor: Color) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(label, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = Color(0xFF111111))
            Text("${SadaCatalog.formatCompactNumber(points)} نقطة", fontSize = 11.sp, color = Color(0xFF7A7367))
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(9.dp)
                .clip(RoundedCornerShape(999.dp))
                .background(Color(0xFFFAF7F0))
                .border(1.dp, Color(0xFFE6E2D8), RoundedCornerShape(999.dp)),
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(progress.coerceIn(0f, 1f))
                    .fillMaxHeight()
                    .background(barColor, RoundedCornerShape(999.dp)),
            )
        }
        Text(
            text = if (remaining <= 0L) "المستوى الأقصى" else "المتبقي للمستوى التالي: ${SadaCatalog.formatCompactNumber(remaining)}",
            fontSize = 10.sp,
            color = Color(0xFF7A7367),
        )
    }
}

@Composable
fun Top3PodiumTile(
    rank: Int,
    entry: RankingEntry?,
    scoreIcon: String,
    modifier: Modifier = Modifier,
    onClick: () -> Unit = {},
) {
    val isFirst = rank == 1
    val badgeBg = when (rank) {
        1 -> Color(0xFFD99A1E)
        2 -> Color(0xFF64748B)
        else -> Color(0xFF9A3412)
    }
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .padding(top = if (isFirst) 0.dp else 14.dp)
            .clickable(enabled = entry != null, onClick = onClick),
    ) {
        if (isFirst) Text("👑", fontSize = 20.sp)
        Box(contentAlignment = Alignment.BottomCenter) {
            if (entry != null) {
                AvatarWithFrame(entry.name, entry.avatarIndex, entry.frameId, entry.avatarUri, if (isFirst) 68.dp else 56.dp)
            } else {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(if (isFirst) 68.dp else 56.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFFAF7F0))
                        .border(2.dp, badgeBg, CircleShape),
                ) {
                    Text("—", color = Color(0xFF7A7367))
                }
            }
            Box(
                modifier = Modifier
                    .background(badgeBg, RoundedCornerShape(999.dp))
                    .border(1.dp, Color(0xFFFFDF8E), RoundedCornerShape(999.dp))
                    .padding(horizontal = 8.dp, vertical = 1.dp),
            ) {
                Text("TOP$rank", color = Color.White, fontSize = 9.sp, fontWeight = FontWeight.Black)
            }
        }
        Spacer(Modifier.height(4.dp))
        Text(
            text = entry?.name ?: "—",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            color = Color(0xFF111111),
        )
        Text(
            text = "$scoreIcon ${if (entry != null) SadaCatalog.formatCompactNumber(entry.score) else "0"}",
            fontSize = 10.sp,
            fontWeight = FontWeight.ExtraBold,
            color = Color(0xFF4A443B),
        )
    }
}
