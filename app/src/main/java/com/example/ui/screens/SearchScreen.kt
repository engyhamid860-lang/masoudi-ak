package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.SadaViewModel
import com.example.ui.components.AvatarWithFrame
import com.example.ui.components.VipBadge
import com.example.ui.theme.*

@Composable
fun SearchScreen(
    viewModel: SadaViewModel,
    onClose: () -> Unit,
) {
    val allUsers by viewModel.allUsers.collectAsState()
    val rooms by viewModel.rooms.collectAsState()
    var query by remember { mutableStateOf("") }

    val q = query.trim().lowercase()
    val matchedUsers = remember(allUsers, q) {
        if (q.isEmpty()) allUsers.take(15)
        else allUsers.filter {
            it.displayName.lowercase().contains(q) || it.userCode.lowercase().contains(q)
        }
    }
    val matchedRooms = remember(rooms, q) {
        if (q.isEmpty()) rooms.take(10)
        else rooms.filter {
            it.title.lowercase().contains(q) || it.id.lowercase().contains(q) || it.hostName.lowercase().contains(q)
        }
    }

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
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text("ابحث عن ID أو اسم مستخدم أو غرفة...", fontSize = 13.sp) },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                singleLine = true,
                shape = RoundedCornerShape(999.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = PureWhiteSurface,
                    unfocusedContainerColor = PureWhiteSurface,
                ),
                modifier = Modifier.weight(1f),
            )
        }

        LazyColumn(
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 32.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            if (matchedRooms.isNotEmpty()) {
                item { Text("الغرف الصوتية", fontSize = 14.sp, fontWeight = FontWeight.Black, color = GoldDark) }
                items(matchedRooms, key = { it.id }) { room ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(PureWhiteSurface)
                            .border(1.dp, SoftCreamBorder, RoundedCornerShape(16.dp))
                            .clickable { viewModel.enterRoom(room.id) }
                            .padding(12.dp),
                    ) {
                        AvatarWithFrame(room.title, room.hostAvatarIndex, null, room.roomAvatarUri ?: room.hostAvatarUri, 44.dp)
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(room.title, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                            Text("ID: ${room.id} • ${room.hostName}", fontSize = 11.sp, color = TextSecondary)
                        }
                        Text("${room.onlineCount} متصل", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = EmeraldLive)
                    }
                }
            }

            if (matchedUsers.isNotEmpty()) {
                item { Text("المستخدمون", fontSize = 14.sp, fontWeight = FontWeight.Black, color = GoldDark) }
                items(matchedUsers, key = { it.id }) { u ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(PureWhiteSurface)
                            .border(1.dp, SoftCreamBorder, RoundedCornerShape(16.dp))
                            .clickable { viewModel.openUserProfileDetail(u) }
                            .padding(12.dp),
                    ) {
                        AvatarWithFrame(u.displayName, u.avatarIndex, u.equippedFrameId, u.avatarUri, 44.dp)
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(u.displayName, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                                VipBadge(u.vipLevel, compact = true)
                            }
                            Text("ID: ${u.userCode} • ${u.country}", fontSize = 11.sp, color = TextSecondary)
                        }
                    }
                }
            }
        }
    }
}
