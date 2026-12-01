package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.local.UserProfileEntity
import com.example.ui.SadaViewModel
import com.example.ui.SubOverlay
import com.example.ui.components.AvatarWithFrame
import com.example.ui.components.VipBadge
import com.example.ui.theme.*

@Composable
fun ChatTabScreen(viewModel: SadaViewModel) {
    val userProfile by viewModel.userProfile.collectAsState()
    val directMessages by viewModel.directMessages.collectAsState()
    val relations by viewModel.relations.collectAsState()
    val allUsers by viewModel.allUsers.collectAsState()

    var selectedSection by remember { mutableIntStateOf(0) } // 0: المحادثات, 1: الأصدقاء, 2: المتابَعون
    var searchQuery by remember { mutableStateOf("") }

    val peersMap = remember(allUsers) { allUsers.associateBy { it.id } }

    val conversationPeers = remember(directMessages, peersMap, searchQuery) {
        directMessages
            .groupBy { it.peerId }
            .map { (peerId, msgs) ->
                val latest = msgs.maxByOrNull { it.timestamp }
                val profile = peersMap[peerId]
                Triple(peerId, profile, latest)
            }
            .sortedByDescending { it.third?.timestamp ?: 0L }
            .filter { (_, profile, latest) ->
                val q = searchQuery.trim().lowercase()
                q.isEmpty() ||
                    (profile?.displayName?.lowercase()?.contains(q) == true) ||
                    (latest?.peerName?.lowercase()?.contains(q) == true)
            }
    }

    val friendRelations = remember(relations, searchQuery) {
        relations.filter { it.isFriend && !it.isBlocked }.filter {
            searchQuery.isBlank() || it.targetName.contains(searchQuery, ignoreCase = true)
        }
    }

    val followingRelations = remember(relations, searchQuery) {
        relations.filter { it.isFollowing && !it.isBlocked }.filter {
            searchQuery.isBlank() || it.targetName.contains(searchQuery, ignoreCase = true)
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
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 18.dp, vertical = 14.dp),
        ) {
            Text("الدردشة والرسائل", fontSize = 20.sp, fontWeight = FontWeight.Black, color = TextPrimary)
            IconButton(onClick = { viewModel.setActiveOverlay(SubOverlay.SEARCH) }) {
                Icon(Icons.Default.Search, contentDescription = "بحث عن مستخدمين", tint = TextPrimary)
            }
        }

        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = { Text("ابحث بالاسم أو الكود...", fontSize = 13.sp) },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = TextSecondary) },
            singleLine = true,
            shape = RoundedCornerShape(999.dp),
            colors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = PureWhiteSurface,
                unfocusedContainerColor = PureWhiteSurface,
                focusedBorderColor = GoldPrimary,
                unfocusedBorderColor = SoftCreamBorder,
            ),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        )

        Spacer(Modifier.height(10.dp))

        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        ) {
            listOf("المحادثات", "الأصدقاء", "المتابَعون").forEachIndexed { idx, label ->
                val active = selectedSection == idx
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(999.dp))
                        .background(if (active) ActionBlack else PureWhiteSurface)
                        .border(1.dp, if (active) ActionBlack else SoftCreamBorder, RoundedCornerShape(999.dp))
                        .clickable { selectedSection = idx }
                        .padding(vertical = 8.dp),
                ) {
                    Text(
                        text = label,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (active) GoldAccent else TextSecondary,
                    )
                }
            }
        }

        Spacer(Modifier.height(10.dp))

        LazyColumn(
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            when (selectedSection) {
                0 -> {
                    if (conversationPeers.isEmpty()) {
                        item { EmptyChatState("لا توجد محادثات خاصة بعد") }
                    } else {
                        items(conversationPeers, key = { it.first }) { (peerId, profile, latest) ->
                            val targetProfile = profile ?: UserProfileEntity(
                                id = peerId,
                                userCode = latest?.peerCode ?: "000000",
                                displayName = latest?.peerName ?: "مستخدم",
                                bio = "",
                                gender = "M",
                                country = "السعودية",
                                avatarIndex = latest?.peerAvatarIndex ?: 0,
                                avatarUri = latest?.peerAvatarUri,
                                coins = 0L, diamonds = 0L, wealthLevel = 1, charmLevel = 1,
                                vipLevel = latest?.peerVipLevel ?: 0, vipExpiresAt = 0L,
                                totalCoinsSpent = 0L, totalDiamondsEarned = 0L,
                                equippedFrameId = null, equippedVehicleId = null,
                                agencyId = null, agencyRole = "NONE",
                                familyId = null, familyRole = "NONE",
                                cpPartnerId = null, cpPartnerName = null, cpPartnerAvatarIndex = 0,
                                cpPartnerAvatarUri = null, cpPartnerFrameId = null,
                                cpLevel = 0, cpXp = 0L, cpStartedAt = 0L, lastFamilyRewardAt = 0L,
                                followersCount = 0, followingCount = 0, friendsCount = 0,
                                isOnline = true, lastCheckInAt = 0L, checkInStreak = 0,
                                micTargetEnabled = true, micTargetProgress = 0, micTargetGoal = 5000,
                                showEntryAndGiftEffects = true, showMicSeatEffects = true,
                                hideRoomChatText = false, language = "ar",
                                notificationsEnabled = true, soundEffectsEnabled = true,
                            )
                            ChatPeerRow(
                                name = targetProfile.displayName,
                                subtitle = latest?.content ?: "ابدأ المحادثة الآن",
                                avatarIndex = targetProfile.avatarIndex,
                                avatarUri = targetProfile.avatarUri,
                                frameId = targetProfile.equippedFrameId,
                                vipLevel = targetProfile.vipLevel,
                                onClick = { viewModel.openDirectChat(targetProfile) },
                            )
                        }
                    }
                }
                1 -> {
                    if (friendRelations.isEmpty()) {
                        item { EmptyChatState("لا يوجد أصدقاء مضافون بعد") }
                    } else {
                        items(friendRelations, key = { it.id }) { rel ->
                            val target = peersMap[rel.targetId]
                            ChatPeerRow(
                                name = rel.targetName,
                                subtitle = "ID: ${rel.targetCode} • صديق",
                                avatarIndex = rel.targetAvatarIndex,
                                avatarUri = rel.targetAvatarUri,
                                frameId = target?.equippedFrameId,
                                vipLevel = rel.targetVipLevel,
                                onClick = {
                                    if (target != null) viewModel.openDirectChat(target)
                                    else viewModel.openUserProfileDetail(
                                        userProfile?.copy(
                                            id = rel.targetId,
                                            userCode = rel.targetCode,
                                            displayName = rel.targetName,
                                            avatarIndex = rel.targetAvatarIndex,
                                            avatarUri = rel.targetAvatarUri,
                                            vipLevel = rel.targetVipLevel,
                                        ) ?: return@ChatPeerRow,
                                    )
                                },
                            )
                        }
                    }
                }
                else -> {
                    if (followingRelations.isEmpty()) {
                        item { EmptyChatState("قائمة المتابَعة فارغة") }
                    } else {
                        items(followingRelations, key = { it.id }) { rel ->
                            val target = peersMap[rel.targetId]
                            ChatPeerRow(
                                name = rel.targetName,
                                subtitle = "ID: ${rel.targetCode} • متابَع",
                                avatarIndex = rel.targetAvatarIndex,
                                avatarUri = rel.targetAvatarUri,
                                frameId = target?.equippedFrameId,
                                vipLevel = rel.targetVipLevel,
                                onClick = { if (target != null) viewModel.openUserProfileDetail(target) },
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ChatPeerRow(
    name: String,
    subtitle: String,
    avatarIndex: Int,
    avatarUri: String?,
    frameId: String?,
    vipLevel: Int,
    onClick: () -> Unit,
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(PureWhiteSurface)
            .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 12.dp),
    ) {
        AvatarWithFrame(name, avatarIndex, frameId, avatarUri, 48.dp)
        Spacer(Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(name, fontSize = 14.sp, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                VipBadge(vipLevel, compact = true)
            }
            Spacer(Modifier.height(2.dp))
            Text(
                text = subtitle,
                fontSize = 12.sp,
                color = TextSecondary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
private fun EmptyChatState(text: String) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 42.dp)
            .background(PureWhiteSurface, RoundedCornerShape(22.dp))
            .border(1.dp, SoftCreamBorder, RoundedCornerShape(22.dp))
            .padding(32.dp),
    ) {
        Text("💬", fontSize = 36.sp)
        Spacer(Modifier.height(8.dp))
        Text(text, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
    }
}
