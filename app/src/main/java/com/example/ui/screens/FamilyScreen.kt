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
import com.example.ui.SadaViewModel
import com.example.ui.components.AvatarWithFrame
import com.example.ui.components.VipBadge
import com.example.ui.theme.*

@Composable
fun FamilyScreen(
    viewModel: SadaViewModel,
    onClose: () -> Unit,
) {
    val user by viewModel.userProfile.collectAsState()
    val families by viewModel.families.collectAsState()
    val allMembers by viewModel.allFamilyMembers.collectAsState()

    val myFamily = families.firstOrNull { it.id == user?.familyId }
    val familyMembers = remember(myFamily, allMembers) {
        if (myFamily == null) emptyList() else allMembers.filter { it.familyId == myFamily.id }
    }

    var joinCode by remember { mutableStateOf("") }
    var newName by remember { mutableStateOf("") }
    var newSlogan by remember { mutableStateOf("") }
    var selectedEmblem by remember { mutableStateOf("🏰") }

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
            Text("نظام العائلات", fontSize = 19.sp, fontWeight = FontWeight.Black, color = TextPrimary)
        }

        LazyColumn(
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 32.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            if (myFamily != null) {
                item {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                Brush.linearGradient(listOf(Color(0xFF064E3B), Color(0xFF047857))),
                                RoundedCornerShape(22.dp),
                            )
                            .padding(20.dp),
                    ) {
                        Text(myFamily.emblemEmoji, fontSize = 42.sp)
                        Text(myFamily.name, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Black)
                        Text(myFamily.slogan, color = Color.White.copy(alpha = 0.85f), fontSize = 12.sp)
                        Spacer(Modifier.height(4.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Text("كود: ${myFamily.code}", color = GoldAccent, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            Text("Lv.${myFamily.familyLevel}", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            Text("${myFamily.memberCount} عضو", color = Color.White, fontSize = 12.sp)
                        }
                    }
                }

                item {
                    Row(
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("أعضاء العائلة", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                        OutlinedButton(onClick = { viewModel.leaveFamily() }, shape = RoundedCornerShape(999.dp)) {
                            Text("مغادرة", color = CrimsonAccent, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }

                items(familyMembers, key = { it.id }) { m ->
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
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(m.name, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                                VipBadge(m.vipLevel, compact = true)
                            }
                            Text("ID: ${m.userCode} • ${m.role}", fontSize = 11.sp, color = TextSecondary)
                        }
                        Text("XP ${m.contributionXp}", fontSize = 12.sp, fontWeight = FontWeight.Black, color = EmeraldLive)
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
                        Text("الانضمام لعائلة", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                        OutlinedTextField(
                            value = joinCode,
                            onValueChange = { joinCode = it },
                            label = { Text("كود العائلة") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                        Button(
                            onClick = { viewModel.joinFamilyByCode(joinCode) },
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
                        Text("إنشاء عائلة جديدة", fontSize = 15.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf("🏰", "🦁", "🦅", "👑", "🔥").forEach { e ->
                                FilterChip(
                                    selected = selectedEmblem == e,
                                    onClick = { selectedEmblem = e },
                                    label = { Text(e, fontSize = 16.sp) },
                                )
                            }
                        }
                        OutlinedTextField(
                            value = newName,
                            onValueChange = { newName = it },
                            label = { Text("اسم العائلة") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                        OutlinedTextField(
                            value = newSlogan,
                            onValueChange = { newSlogan = it },
                            label = { Text("شعار العائلة") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                        Button(
                            onClick = { viewModel.createFamily(newName, newSlogan, selectedEmblem) },
                            colors = ButtonDefaults.buttonColors(containerColor = EmeraldLive),
                            shape = RoundedCornerShape(999.dp),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("تأسيس العائلة", color = Color.White, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }
}
