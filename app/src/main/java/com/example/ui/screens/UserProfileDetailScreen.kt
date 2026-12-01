package com.example.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.R
import com.example.data.local.SadaCatalog
import com.example.data.local.UserProfileEntity
import com.example.ui.SadaViewModel
import com.example.ui.SubOverlay
import com.example.ui.components.*
import com.example.ui.theme.*

@Composable
fun UserProfileDetailScreen(
    viewModel: SadaViewModel,
    targetProfile: UserProfileEntity,
    onClose: () -> Unit,
) {
    val context = LocalContext.current
    val myProfile by viewModel.userProfile.collectAsState()
    val allUsers by viewModel.allUsers.collectAsState()
    val relations by viewModel.relations.collectAsState()
    val agencies by viewModel.agencies.collectAsState()
    val families by viewModel.families.collectAsState()
    val storeItems by viewModel.storeItems.collectAsState()
    val ownedItems by viewModel.ownedItems.collectAsState()

    val profile = allUsers.firstOrNull { it.id == targetProfile.id } ?: targetProfile
    val isSelf = profile.id == myProfile?.id
    val relation = relations.firstOrNull { it.targetId == profile.id }

    var selectedTab by remember { mutableIntStateOf(0) } // 0: علاقة, 1: ملكية
    var showEditModal by remember { mutableStateOf(false) }
    var editName by remember(profile.displayName) { mutableStateOf(profile.displayName) }
    var editBio by remember(profile.bio) { mutableStateOf(profile.bio) }
    var editCountry by remember(profile.country) { mutableStateOf(profile.country) }
    var editGender by remember(profile.gender) { mutableStateOf(profile.gender) }

    val imagePicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
        if (uri != null && isSelf) {
            viewModel.encodePickedImageToDataUrl(context, uri) { dataUrl ->
                viewModel.updateAvatarUri(dataUrl)
            }
        }
    }

    val userAgency = agencies.firstOrNull { it.id == profile.agencyId }
    val userFamily = families.firstOrNull { it.id == profile.familyId }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CreamBackground)
            .verticalScroll(rememberScrollState())
            .padding(bottom = 32.dp),
    ) {
        // Stage Photo Backdrop fading into cream/white
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(220.dp),
        ) {
            Image(
                painter = painterResource(R.drawable.img_room_stage_bg_1795984686957),
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize(),
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            listOf(
                                Color.Black.copy(alpha = 0.25f),
                                Color.Transparent,
                                CreamBackground,
                            ),
                        ),
                    ),
            )
            IconButton(
                onClick = onClose,
                modifier = Modifier
                    .statusBarsPadding()
                    .align(Alignment.TopStart)
                    .padding(10.dp)
                    .clip(CircleShape)
                    .background(Color.Black.copy(alpha = 0.4f)),
            ) {
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = "رجوع", tint = Color.White)
            }
            if (isSelf) {
                IconButton(
                    onClick = { showEditModal = true },
                    modifier = Modifier
                        .statusBarsPadding()
                        .align(Alignment.TopEnd)
                        .padding(10.dp)
                        .clip(CircleShape)
                        .background(Color.Black.copy(alpha = 0.4f)),
                ) {
                    Icon(Icons.Default.Edit, contentDescription = "تعديل", tint = Color.White)
                }
            }

            // Overlapping Avatar
            Box(
                contentAlignment = Alignment.BottomEnd,
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .clickable(enabled = isSelf) { imagePicker.launch("image/*") },
            ) {
                AvatarWithFrame(
                    name = profile.displayName,
                    avatarIndex = profile.avatarIndex,
                    frameId = profile.equippedFrameId,
                    avatarUri = profile.avatarUri,
                    size = 92.dp,
                )
                if (isSelf) {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(GoldPrimary)
                            .border(1.5.dp, Color.White, CircleShape),
                    ) {
                        Icon(Icons.Default.CameraAlt, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                    }
                }
            }
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp),
        ) {
            Text(profile.displayName, fontSize = 22.sp, fontWeight = FontWeight.Black, color = TextPrimary)

            val flag = SadaCatalog.COUNTRIES.firstOrNull { it.first == profile.country }?.second ?: "🇸🇦"
            Box(
                modifier = Modifier
                    .background(PureWhiteSurface, RoundedCornerShape(999.dp))
                    .border(1.dp, SoftCreamBorder, RoundedCornerShape(999.dp))
                    .padding(horizontal = 12.dp, vertical = 4.dp),
            ) {
                Text("ID: ${profile.userCode}  •  $flag ${profile.country}", fontSize = 12.sp, color = TextSecondary, fontWeight = FontWeight.Bold)
            }

            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                GenderPillBadge(profile.gender)
                VipBadge(profile.vipLevel)
                WealthLevelCrestBadge(profile.wealthLevel)
                CharmLevelCrestBadge(profile.charmLevel)
            }

            if (profile.bio.isNotBlank()) {
                Text(profile.bio, fontSize = 13.sp, color = TextMuted)
            }

            // 3-col Stats
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(PureWhiteSurface, RoundedCornerShape(16.dp))
                    .border(1.dp, SoftCreamBorder, RoundedCornerShape(16.dp))
                    .padding(vertical = 12.dp),
            ) {
                ProfileStatColumn(profile.friendsCount.toString(), "الأصدقاء", Modifier.weight(1f))
                ProfileStatColumn(profile.followersCount.toString(), "المتابعون", Modifier.weight(1f))
                ProfileStatColumn(profile.followingCount.toString(), "يتابع", Modifier.weight(1f))
            }

            // Action Buttons
            if (isSelf) {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                    Button(
                        onClick = { showEditModal = true },
                        colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("تعديل الملف الشخصي", color = Color.White, fontWeight = FontWeight.Bold)
                    }
                    OutlinedButton(
                        onClick = { viewModel.setActiveOverlay(SubOverlay.SETTINGS) },
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text("الإعدادات", color = TextPrimary, fontWeight = FontWeight.Bold)
                    }
                }
            } else {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                    Button(
                        onClick = { viewModel.toggleFriendByCode(profile.userCode) },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (relation?.isFriend == true) ActionBlack else GoldPrimary,
                        ),
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text(
                            text = if (relation?.isFriend == true) "صديق ✓" else "إضافة صديق",
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                    OutlinedButton(
                        onClick = { viewModel.followByCode(profile.userCode) },
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Text(
                            text = if (relation?.isFollowing == true) "متابَع ✓" else "متابعة",
                            color = TextPrimary,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                    OutlinedButton(
                        onClick = { viewModel.openDirectChat(profile) },
                        shape = RoundedCornerShape(999.dp),
                    ) {
                        Text("دردشة", color = GoldDark, fontWeight = FontWeight.Bold)
                    }
                }
            }

            // Medals & Badges Hall
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier
                    .fillMaxWidth()
                    .background(SoftGoldSurface, RoundedCornerShape(16.dp))
                    .border(1.dp, WarmGoldBorder, RoundedCornerShape(16.dp))
                    .padding(horizontal = 16.dp, vertical = 12.dp),
            ) {
                Text("🏅 قاعة الأوسمة والشارات", fontSize = 13.sp, fontWeight = FontWeight.ExtraBold, color = GoldDark)
                Text("Lv.${profile.wealthLevel + profile.charmLevel}", fontSize = 12.sp, fontWeight = FontWeight.Black, color = TextPrimary)
            }

            // Role Bars (Agency & Family)
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .background(PureWhiteSurface, RoundedCornerShape(14.dp))
                        .border(1.dp, WarmGoldBorder, RoundedCornerShape(14.dp))
                        .padding(12.dp),
                ) {
                    Column {
                        Text("🛡️ الوكالة", fontSize = 11.sp, color = TextSecondary)
                        Text(
                            text = userAgency?.name ?: "بدون وكالة",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary,
                        )
                    }
                }
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .background(PureWhiteSurface, RoundedCornerShape(14.dp))
                        .border(1.dp, WarmGoldBorder, RoundedCornerShape(14.dp))
                        .padding(12.dp),
                ) {
                    Column {
                        Text("🏰 العائلة", fontSize = 11.sp, color = TextSecondary)
                        Text(
                            text = userFamily?.name ?: "بدون عائلة",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary,
                        )
                    }
                }
            }

            // علاقة | ملكية Tabs
            Row(
                horizontalArrangement = Arrangement.spacedBy(24.dp),
                modifier = Modifier.padding(top = 6.dp),
            ) {
                listOf("علاقة", "ملكية").forEachIndexed { idx, title ->
                    val active = selectedTab == idx
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier.clickable { selectedTab = idx },
                    ) {
                        Text(
                            text = title,
                            fontSize = 15.sp,
                            fontWeight = if (active) FontWeight.Black else FontWeight.Medium,
                            color = if (active) TextPrimary else TextSecondary,
                        )
                        Spacer(Modifier.height(4.dp))
                        Box(
                            modifier = Modifier
                                .width(28.dp)
                                .height(3.dp)
                                .background(if (active) GoldPrimary else Color.Transparent, RoundedCornerShape(999.dp)),
                        )
                    }
                }
            }

            if (selectedTab == 0) {
                // CP Twin-Ring Golden Card
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(20.dp))
                        .background(Brush.horizontalGradient(listOf(Color(0xFFFFF8E6), Color(0xFFFEEAB8))))
                        .border(1.dp, WarmGoldBorder, RoundedCornerShape(20.dp))
                        .clickable { viewModel.setActiveOverlay(SubOverlay.CP) }
                        .padding(16.dp),
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("💞 ارتباط CP", fontSize = 14.sp, fontWeight = FontWeight.Black, color = GoldDark)
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = if (profile.cpPartnerName != null) {
                                "شريك: ${profile.cpPartnerName} • Lv.${profile.cpLevel}"
                            } else {
                                "لا يوجد شريك CP حالياً — اضغط للإرسال"
                            },
                            fontSize = 12.sp,
                            color = TextPrimary,
                            fontWeight = FontWeight.SemiBold,
                        )
                    }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        AvatarWithFrame(profile.displayName, profile.avatarIndex, profile.equippedFrameId, profile.avatarUri, 44.dp)
                        if (profile.cpPartnerName != null) {
                            Spacer(Modifier.width(4.dp))
                            AvatarWithFrame(profile.cpPartnerName, profile.cpPartnerAvatarIndex, profile.cpPartnerFrameId, profile.cpPartnerAvatarUri, 44.dp)
                        }
                    }
                }

                WealthAndCharismaProgressCard(profile.totalCoinsSpent, profile.totalDiamondsEarned)
            } else {
                // Owned store frames & vehicles
                val myOwned = if (isSelf) ownedItems else emptyList()
                if (myOwned.isEmpty()) {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(PureWhiteSurface, RoundedCornerShape(18.dp))
                            .border(1.dp, SoftCreamBorder, RoundedCornerShape(18.dp))
                            .padding(24.dp),
                    ) {
                        Text("لا توجد مقتنيات مملوكة معروضة", color = TextSecondary, fontSize = 13.sp)
                    }
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        myOwned.forEach { owned ->
                            val item = storeItems.firstOrNull { it.id == owned.itemId }
                            if (item != null) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .background(PureWhiteSurface, RoundedCornerShape(14.dp))
                                        .border(1.dp, SoftCreamBorder, RoundedCornerShape(14.dp))
                                        .padding(12.dp),
                                ) {
                                    Column {
                                        Text(item.name, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = TextPrimary)
                                        Text(if (item.category == "FRAME") "إطار شخصي" else "مركبة دخولية", fontSize = 11.sp, color = TextSecondary)
                                    }
                                    Text(
                                        text = if (owned.isEquipped) "مجهّز ✓" else "مملوك",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (owned.isEquipped) EmeraldLive else GoldDark,
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (showEditModal) {
        Dialog(onDismissRequest = { showEditModal = false }) {
            Surface(shape = RoundedCornerShape(24.dp), color = CreamBackground, modifier = Modifier.fillMaxWidth()) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.padding(20.dp)) {
                    Text("تعديل الملف الشخصي", fontSize = 17.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                    OutlinedTextField(
                        value = editName,
                        onValueChange = { editName = it },
                        label = { Text("الاسم المستعار") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = editBio,
                        onValueChange = { editBio = it },
                        label = { Text("النبذة التعريفية") },
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(selected = editGender == "M", onClick = { editGender = "M" }, label = { Text("♂ ذكر") })
                        FilterChip(selected = editGender == "F", onClick = { editGender = "F" }, label = { Text("♀ أنثى") })
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        SadaCatalog.COUNTRIES.take(4).forEach { (cName, flag) ->
                            FilterChip(selected = editCountry == cName, onClick = { editCountry = cName }, label = { Text(flag) })
                        }
                    }
                    Button(
                        onClick = {
                            viewModel.updateProfile(editName, editBio, editCountry, editGender) { ok ->
                                if (ok) showEditModal = false
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("حفظ التغييرات", color = Color.White, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
private fun ProfileStatColumn(value: String, label: String, modifier: Modifier = Modifier) {
    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = modifier) {
        Text(value, fontSize = 16.sp, fontWeight = FontWeight.Black, color = TextPrimary)
        Text(label, fontSize = 11.sp, color = TextSecondary)
    }
}
