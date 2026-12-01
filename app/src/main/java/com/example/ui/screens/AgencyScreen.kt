package com.example.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.local.SadaCatalog
import com.example.ui.SadaViewModel
import com.example.ui.components.AvatarWithFrame
import com.example.ui.theme.*

@Composable
fun AgencyScreen(
    viewModel: SadaViewModel,
    onClose: () -> Unit,
) {
    val user by viewModel.userProfile.collectAsState()
    val agencies by viewModel.agencies.collectAsState()
    val allMembers by viewModel.allAgencyMembers.collectAsState()

    val myAgency = agencies.firstOrNull { it.id == user?.agencyId }
    val agencyMembers = remember(myAgency, allMembers) {
        if (myAgency == null) emptyList() else allMembers.filter { it.agencyId == myAgency.id }
    }

    var joinCode by remember { mutableStateOf("") }
    var newName by remember { mutableStateOf("") }
    var newDesc by remember { mutableStateOf("") }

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
            Text("الوكالات والمذيعين", fontSize = 19.sp, fontWeight = FontWeight.Black, color = TextPrimary)
        }

        LazyColumn(
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 32.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(150.dp)
                        .clip(RoundedCornerShape(20.dp)),
                ) {
                    Image(
                        painter = painterResource(R.drawable.img_agency_header_1795984671112),
                        contentDescription = null,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.72f)))),
                    )
                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .padding(16.dp),
                    ) {
                        Text(
                            text = myAgency?.name ?: "نظام الوكالات المعتمد",
                            color = GoldAccent,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Black,
                        )
                        Text(
                            text = if (myAgency != null) "كود الوكالة: ${myAgency.code} • نسبة العمولة ${myAgency.commissionPercent}%" else "أنشئ وكالتك أو انضم بكود الدعوة",
                            color = Color.White,
                            fontSize = 12.sp,
                        )
                    }
                }
            }

            if (myAgency != null) {
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        AgencyStatCard("الأعضاء", "${myAgency.memberCount}", Modifier.weight(1f))
                        AgencyStatCard("المستوى", "Lv.${myAgency.level}", Modifier.weight(1f))
                        AgencyStatCard("الألماس", SadaCatalog.formatCompactNumber(myAgency.totalDiamonds), Modifier.weight(1f))
                    }
                }
                item {
                    Row(
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("أعضاء الوكالة", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                        OutlinedButton(
                            onClick = { viewModel.leaveAgency() },
                            shape = RoundedCornerShape(999.dp),
                        ) {
                            Text("مغادرة الوكالة", color = CrimsonAccent, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
                items(agencyMembers, key = { it.id }) { m ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(PureWhiteSurface, RoundedCornerShape(16.dp))
                            .border(1.dp, SoftCreamBorder, RoundedCornerShape(16.dp))
                            .padding(12.dp),
                    ) {
                        AvatarWithFrame(m.name, m.avatarIndex, null, m.avatarUri, 44.dp)
                        Spacer(Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(m.name, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Text("ID: ${m.userCode} • ساعات المايك: ${String.format("%.1f", m.micHours)}", fontSize = 11.sp, color = TextSecondary)
                        }
                        Text("💎 ${m.diamondsEarned}", fontSize = 13.sp, fontWeight = FontWeight.Black, color = SkyAccent)
                    }
                }
            } else {
                item {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(PureWhiteSurface, RoundedCornerShape(18.dp))
                            .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
                            .padding(16.dp),
                    ) {
                        Text("الانضمام إلى وكالة", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                        OutlinedTextField(
                            value = joinCode,
                            onValueChange = { joinCode = it },
                            label = { Text("كود الوكالة") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                        Button(
                            onClick = { viewModel.joinAgencyByCode(joinCode) },
                            colors = ButtonDefaults.buttonColors(containerColor = ActionBlack),
                            shape = RoundedCornerShape(999.dp),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("انضمام", color = GoldAccent, fontWeight = FontWeight.Bold)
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
                        Text("تأسيس وكالة جديدة", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                        OutlinedTextField(
                            value = newName,
                            onValueChange = { newName = it },
                            label = { Text("اسم الوكالة") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                        OutlinedTextField(
                            value = newDesc,
                            onValueChange = { newDesc = it },
                            label = { Text("وصف الوكالة") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                        Button(
                            onClick = { viewModel.createAgency(newName, newDesc) },
                            colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                            shape = RoundedCornerShape(999.dp),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("إنشاء الوكالة", color = Color.White, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AgencyStatCard(label: String, value: String, modifier: Modifier = Modifier) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .background(PureWhiteSurface, RoundedCornerShape(16.dp))
            .border(1.dp, SoftCreamBorder, RoundedCornerShape(16.dp))
            .padding(vertical = 12.dp),
    ) {
        Text(value, fontSize = 16.sp, fontWeight = FontWeight.Black, color = TextPrimary)
        Text(label, fontSize = 11.sp, color = TextSecondary)
    }
}
