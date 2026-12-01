package com.example.ui.screens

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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.local.SadaCatalog
import com.example.ui.SadaViewModel
import com.example.ui.components.AvatarWithFrame
import com.example.ui.components.SadaLevelBar
import com.example.ui.theme.*

@Composable
fun CpSystemScreen(
    viewModel: SadaViewModel,
    onClose: () -> Unit,
) {
    val user by viewModel.userProfile.collectAsState()
    val cpRequests by viewModel.cpRequests.collectAsState()

    var targetCode by remember { mutableStateOf("") }

    val incomingPending = cpRequests.filter { it.toUserId == user?.id && it.status == "PENDING" }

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
            Text("نظام الشريك CP", fontSize = 19.sp, fontWeight = FontWeight.Black, color = TextPrimary)
        }

        LazyColumn(
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 32.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            item {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.linearGradient(listOf(Color(0xFFFFF1F2), Color(0xFFFFF4D6))),
                            RoundedCornerShape(24.dp),
                        )
                        .border(1.dp, WarmGoldBorder, RoundedCornerShape(24.dp))
                        .padding(20.dp),
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(18.dp),
                    ) {
                        AvatarWithFrame(
                            name = user?.displayName ?: "M",
                            avatarIndex = user?.avatarIndex ?: 0,
                            frameId = user?.equippedFrameId,
                            avatarUri = user?.avatarUri,
                            size = 66.dp,
                        )
                        Text("💞", fontSize = 30.sp)
                        if (user?.cpPartnerName != null) {
                            AvatarWithFrame(
                                name = user?.cpPartnerName ?: "P",
                                avatarIndex = user?.cpPartnerAvatarIndex ?: 0,
                                frameId = user?.cpPartnerFrameId,
                                avatarUri = user?.cpPartnerAvatarUri,
                                size = 66.dp,
                            )
                        } else {
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .size(66.dp)
                                    .background(PureWhiteSurface, androidx.compose.foundation.shape.CircleShape)
                                    .border(1.5.dp, WarmGoldBorder, androidx.compose.foundation.shape.CircleShape),
                            ) {
                                Text("؟", fontSize = 24.sp, color = TextSecondary, fontWeight = FontWeight.Black)
                            }
                        }
                    }

                    if (user?.cpPartnerName != null) {
                        val lvl = SadaCatalog.calculateCpLevelFromXp(user?.cpXp ?: 0L)
                        val prog = SadaCatalog.cpProgressInCurrentLevel(user?.cpXp ?: 0L)
                        val rem = SadaCatalog.cpXpNeededForNextLevel(user?.cpXp ?: 0L)
                        Text(
                            text = "${user?.displayName} ❤️ ${user?.cpPartnerName}",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Black,
                            color = TextPrimary,
                        )
                        SadaLevelBar("💞 مستوى CP Lv.$lvl", user?.cpXp ?: 0L, prog, rem, CrimsonAccent)
                        OutlinedButton(
                            onClick = { viewModel.breakupCp() },
                            shape = RoundedCornerShape(999.dp),
                        ) {
                            Text("فك ارتباط CP", color = CrimsonAccent, fontWeight = FontWeight.Bold)
                        }
                    } else {
                        Text("لا يوجد ارتباط CP حالياً", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                        Text("أرسل دعوة CP لصديقك لرفع المستوى المشترك بالهدايا", fontSize = 12.sp, color = TextSecondary)
                    }
                }
            }

            if (user?.cpPartnerId == null) {
                item {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(PureWhiteSurface, RoundedCornerShape(18.dp))
                            .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
                            .padding(16.dp),
                    ) {
                        Text("إرسال طلب ارتباط CP", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                        OutlinedTextField(
                            value = targetCode,
                            onValueChange = { targetCode = it },
                            label = { Text("ID الشريك") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                        Button(
                            onClick = { viewModel.sendCpRequest(targetCode) },
                            colors = ButtonDefaults.buttonColors(containerColor = CrimsonAccent),
                            shape = RoundedCornerShape(999.dp),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("إرسال دعوة CP", color = Color.White, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }

            if (incomingPending.isNotEmpty()) {
                item {
                    Text("الطلبات الواردة", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                }
                items(incomingPending, key = { it.id }) { req ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(PureWhiteSurface, RoundedCornerShape(16.dp))
                            .border(1.dp, SoftCreamBorder, RoundedCornerShape(16.dp))
                            .padding(12.dp),
                    ) {
                        AvatarWithFrame(req.fromName, req.fromAvatarIndex, req.fromFrameId, req.fromAvatarUri, 44.dp)
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(req.fromName, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Text("ID: ${req.fromCode}", fontSize = 11.sp, color = TextSecondary)
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Button(
                                onClick = { viewModel.acceptCpRequest(req.id) },
                                colors = ButtonDefaults.buttonColors(containerColor = EmeraldLive),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                            ) {
                                Text("قبول", color = Color.White, fontSize = 12.sp)
                            }
                            OutlinedButton(
                                onClick = { viewModel.declineCpRequest(req.id) },
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                            ) {
                                Text("رفض", color = CrimsonAccent, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}
