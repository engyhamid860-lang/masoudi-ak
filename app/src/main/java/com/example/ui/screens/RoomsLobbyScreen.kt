package com.example.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.GraphicEq
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Search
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import coil.compose.AsyncImage
import com.example.R
import com.example.data.local.SadaCatalog
import com.example.data.local.VoiceRoomEntity
import com.example.ui.SadaViewModel
import com.example.ui.SubOverlay
import com.example.ui.components.AvatarWithFrame
import com.example.ui.theme.*

@Composable
fun RoomsLobbyScreen(viewModel: SadaViewModel) {
    val rooms by viewModel.rooms.collectAsState()
    val userProfile by viewModel.userProfile.collectAsState()
    val followedRoomIds by viewModel.followedRoomIds.collectAsState()

    var selectedLobbyTab by remember { mutableIntStateOf(0) } // 0: الإكسبلور, 1: المتابَعة, 2: غرفتي
    var showCreateModal by remember { mutableStateOf(false) }
    var pinRoomPrompt by remember { mutableStateOf<VoiceRoomEntity?>(null) }
    var pinAttempt by remember { mutableStateOf("") }

    var newTitle by remember { mutableStateOf("") }
    var newTopic by remember { mutableStateOf("أهلاً بكم في غرفتنا الصوتية") }
    var newCountry by remember { mutableStateOf(userProfile?.country ?: "السعودية") }
    var newSeatCount by remember { mutableIntStateOf(8) }
    var newBgIndex by remember { mutableIntStateOf(0) }

    val filteredRooms = remember(rooms, selectedLobbyTab, followedRoomIds, userProfile) {
        when (selectedLobbyTab) {
            1 -> rooms.filter { it.id in followedRoomIds }
            2 -> rooms.filter { it.ownerId == userProfile?.id }
            else -> rooms
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBackground)
            .statusBarsPadding(),
    ) {
        // Top Header Bar
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
                val tabs = listOf("الإكسبلور", "المتابَعة", "غرفتي")
                tabs.forEachIndexed { idx, label ->
                    val selected = selectedLobbyTab == idx
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier.clickable { selectedLobbyTab = idx },
                    ) {
                        Text(
                            text = label,
                            fontSize = if (selected) 18.sp else 15.sp,
                            fontWeight = if (selected) FontWeight.Black else FontWeight.SemiBold,
                            color = if (selected) TextPrimary else TextSecondary,
                        )
                        Spacer(Modifier.height(4.dp))
                        Box(
                            modifier = Modifier
                                .width(24.dp)
                                .height(3.dp)
                                .clip(RoundedCornerShape(999.dp))
                                .background(if (selected) ActionBlack else Color.Transparent),
                        )
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                LobbyIconPill(icon = Icons.Default.Search, desc = "بحث") {
                    viewModel.setActiveOverlay(SubOverlay.SEARCH)
                }
                LobbyIconPill(icon = Icons.Default.EmojiEvents, desc = "الصدارة") {
                    viewModel.setActiveOverlay(SubOverlay.RANKINGS)
                }
                LobbyIconPill(icon = Icons.Default.Add, desc = "إنشاء غرفة", highlight = true) {
                    showCreateModal = true
                }
            }
        }

        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            contentPadding = PaddingValues(start = 14.dp, end = 14.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            // Promo Banner
            item(span = { GridItemSpan(2) }) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(18.dp))
                        .background(
                            Brush.horizontalGradient(
                                listOf(Color(0xFF1E1A12), Color(0xFF4A3410), Color(0xFFD99A1E)),
                            ),
                        )
                        .border(1.dp, WarmGoldBorder, RoundedCornerShape(18.dp))
                        .clickable { viewModel.claimDailyCheckIn() }
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                ) {
                    Column {
                        Text(
                            text = "🎁 المكافآت اليومية ولوحة الصدارة",
                            color = GoldAccent,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Black,
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "اضغط لتسجيل الحضور اليومي وربح العملات",
                            color = Color.White.copy(alpha = 0.85f),
                            fontSize = 11.sp,
                        )
                    }
                    Box(
                        modifier = Modifier
                            .background(Color.White, RoundedCornerShape(999.dp))
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                    ) {
                        Text("استلام", color = ActionBlack, fontSize = 11.sp, fontWeight = FontWeight.ExtraBold)
                    }
                }
            }

            if (filteredRooms.isEmpty()) {
                item(span = { GridItemSpan(2) }) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 48.dp)
                            .background(PureWhiteSurface, RoundedCornerShape(22.dp))
                            .border(1.dp, SoftCreamBorder, RoundedCornerShape(22.dp))
                            .padding(28.dp),
                    ) {
                        Text("🎙️", fontSize = 40.sp)
                        Text(
                            text = when (selectedLobbyTab) {
                                1 -> "لم تتابع أي غرفة بعد"
                                2 -> "لا تملك غرفة صوتية حالياً"
                                else -> "لا توجد غرف نشطة حالياً"
                            },
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary,
                        )
                        Button(
                            onClick = { showCreateModal = true },
                            colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                            shape = RoundedCornerShape(999.dp),
                        ) {
                            Text("أنشئ غرفتك الآن", color = Color.White, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            } else {
                items(filteredRooms, key = { it.id }) { room ->
                    RoomGridCard(
                        room = room,
                        isOwner = room.ownerId == userProfile?.id,
                        onEnter = {
                            if (!room.pinCode.isNullOrBlank() && room.ownerId != userProfile?.id) {
                                pinAttempt = ""
                                pinRoomPrompt = room
                            } else {
                                viewModel.enterRoom(room.id)
                            }
                        },
                        onDelete = { viewModel.deleteRoom(room.id) },
                    )
                }
            }
        }
    }

    if (showCreateModal) {
        Dialog(onDismissRequest = { showCreateModal = false }) {
            Surface(shape = RoundedCornerShape(24.dp), color = CreamBackground, modifier = Modifier.fillMaxWidth()) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(20.dp)) {
                    Text("إنشاء غرفة صوتية", fontSize = 18.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                    OutlinedTextField(
                        value = newTitle,
                        onValueChange = { newTitle = it },
                        label = { Text("اسم الغرفة") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = newTopic,
                        onValueChange = { newTopic = it },
                        label = { Text("وصف أو إعلان الغرفة") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Text("عدد المقاعد", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(8, 12).forEach { cnt ->
                            FilterChip(
                                selected = newSeatCount == cnt,
                                onClick = { newSeatCount = cnt },
                                label = { Text("$cnt مقعد") },
                            )
                        }
                    }
                    Text("خلفية الغرفة", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        SadaCatalog.ROOM_GIF_BACKGROUNDS.forEach { bg ->
                            FilterChip(
                                selected = newBgIndex == bg.index,
                                onClick = { newBgIndex = bg.index },
                                label = { Text(bg.title, fontSize = 11.sp) },
                            )
                        }
                    }
                    Button(
                        onClick = {
                            viewModel.createAndEnterRoom(newTitle, newTopic, newCountry, newBgIndex, newSeatCount) { ok ->
                                if (ok) {
                                    newTitle = ""
                                    showCreateModal = false
                                }
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                    ) {
                        Text("إنشاء والدخول", color = Color.White, fontWeight = FontWeight.ExtraBold)
                    }
                }
            }
        }
    }

    pinRoomPrompt?.let { lockedRoom ->
        Dialog(onDismissRequest = { pinRoomPrompt = null }) {
            Surface(shape = RoundedCornerShape(22.dp), color = CreamBackground, modifier = Modifier.fillMaxWidth()) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(20.dp)) {
                    Text("غرفة محمية برمز PIN", fontSize = 16.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                    OutlinedTextField(
                        value = pinAttempt,
                        onValueChange = { pinAttempt = it },
                        label = { Text("أدخل الرمز السري") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Button(
                        onClick = {
                            viewModel.enterRoom(lockedRoom.id, pinAttempt) { ok ->
                                if (ok) pinRoomPrompt = null
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("دخول", color = Color.White, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
private fun LobbyIconPill(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    desc: String,
    highlight: Boolean = false,
    onClick: () -> Unit,
) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .size(36.dp)
            .clip(CircleShape)
            .background(if (highlight) ActionBlack else PureWhiteSurface)
            .border(1.dp, if (highlight) ActionBlack else SoftCreamBorder, CircleShape)
            .clickable(onClick = onClick),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = desc,
            tint = if (highlight) GoldAccent else TextPrimary,
            modifier = Modifier.size(18.dp),
        )
    }
}

@Composable
private fun RoomGridCard(
    room: VoiceRoomEntity,
    isOwner: Boolean,
    onEnter: () -> Unit,
    onDelete: () -> Unit,
) {
    val flag = SadaCatalog.COUNTRIES.firstOrNull { it.first == room.country }?.second ?: "🇸🇦"
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(PureWhiteSurface)
            .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
            .clickable(onClick = onEnter),
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1f)
                .background(StageNavy),
        ) {
            val coverUri = room.roomAvatarUri ?: room.hostAvatarUri
            if (!coverUri.isNullOrBlank()) {
                AsyncImage(
                    model = coverUri,
                    contentDescription = room.title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
            } else {
                Image(
                    painter = painterResource(R.drawable.img_room_stage_bg_1795984686957),
                    contentDescription = room.title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
            }

            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            listOf(Color.Transparent, Color.Black.copy(alpha = 0.65f)),
                        ),
                    ),
            )

            // Live badge top-right
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(8.dp)
                    .background(Color.Black.copy(alpha = 0.55f), RoundedCornerShape(999.dp))
                    .padding(horizontal = 8.dp, vertical = 3.dp),
            ) {
                Icon(Icons.Default.GraphicEq, contentDescription = null, tint = EmeraldLive, modifier = Modifier.size(12.dp))
                Spacer(Modifier.width(4.dp))
                Text("${room.onlineCount}", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold)
            }

            if (!room.pinCode.isNullOrBlank()) {
                Icon(
                    Icons.Default.Lock,
                    contentDescription = "مقفلة",
                    tint = GoldAccent,
                    modifier = Modifier
                        .align(Alignment.TopStart)
                        .padding(10.dp)
                        .size(16.dp),
                )
            }

            if (isOwner) {
                IconButton(
                    onClick = onDelete,
                    modifier = Modifier
                        .align(Alignment.TopStart)
                        .padding(2.dp)
                        .size(28.dp),
                ) {
                    Icon(Icons.Default.Delete, contentDescription = "حذف الغرفة", tint = Color.White, modifier = Modifier.size(16.dp))
                }
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(8.dp),
            ) {
                AvatarWithFrame(room.hostName, room.hostAvatarIndex, null, room.hostAvatarUri, 26.dp)
                Spacer(Modifier.width(6.dp))
                Text(
                    text = room.hostName,
                    color = Color.White,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 9.dp),
        ) {
            Text(text = flag, fontSize = 13.sp)
            Spacer(Modifier.width(6.dp))
            Text(
                text = room.title,
                color = TextPrimary,
                fontSize = 13.sp,
                fontWeight = FontWeight.ExtraBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}
