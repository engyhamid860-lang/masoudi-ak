package com.example.ui

import android.app.Application
import android.content.Context
import android.net.Uri
import android.util.Base64
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.audio.SoundEffectCue
import com.example.audio.VoiceAudioEngine
import com.example.audio.VoiceAudioSnapshot
import com.example.data.local.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import android.graphics.Bitmap
import android.graphics.BitmapFactory

enum class MainTab { ROOMS, CHAT, PROFILE }

enum class SubOverlay {
    NONE,
    PROFILE_DETAIL,
    CP,
    WALLET,
    STORE_VIP,
    AGENCY,
    FAMILY,
    SEARCH,
    SETTINGS,
    IN_ROOM_CHAT,
    RANKINGS,
}

data class EntranceBannerEvent(
    val userName: String,
    val vipLevel: Int,
    val vehicleName: String?,
    val vehicleKey: String?,
)

data class GiftBannerEvent(
    val senderName: String,
    val recipientName: String,
    val giftName: String,
    val giftEmoji: String,
    val quantity: Int,
    val coinsSpent: Long,
)

@OptIn(ExperimentalCoroutinesApi::class)
class SadaViewModel(application: Application) : AndroidViewModel(application) {
    private val db = SadaDatabase.getInstance(application)
    val repo = SadaRepository(db.sadaDao())
    val audioEngine = VoiceAudioEngine(application)

    val audioState: StateFlow<VoiceAudioSnapshot> = audioEngine.state

    val activeAccountId: StateFlow<String?> = repo.observeActiveAccountId()
        .stateIn(viewModelScope, SharingStarted.Eagerly, null)

    val registeredAccounts: StateFlow<List<RegisteredAccountEntity>> = repo.observeAccounts()
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val allUsers: StateFlow<List<UserProfileEntity>> = repo.observeAllProfiles()
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val userProfile: StateFlow<UserProfileEntity?> = activeAccountId
        .flatMapLatest { id -> if (id == null) flowOf(null) else repo.observeProfile(id) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, null)

    val loggedInAccount: StateFlow<RegisteredAccountEntity?> = combine(activeAccountId, registeredAccounts) { id, list ->
        if (id == null) null else list.firstOrNull { it.id == id }
    }.stateIn(viewModelScope, SharingStarted.Eagerly, null)

    val rooms: StateFlow<List<VoiceRoomEntity>> = repo.observeRooms()
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val storeItems: StateFlow<List<StoreItemEntity>> = repo.observeStoreItems()
        .stateIn(viewModelScope, SharingStarted.Eagerly, SadaCatalog.SEEDED_STORE_ITEMS)

    val ownedItems: StateFlow<List<OwnedStoreItemEntity>> = activeAccountId
        .flatMapLatest { id -> if (id == null) flowOf(emptyList()) else repo.observeOwnedItems(id) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val transactions: StateFlow<List<WalletTransactionEntity>> = activeAccountId
        .flatMapLatest { id -> if (id == null) flowOf(emptyList()) else repo.observeTransactions(id) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val agencies: StateFlow<List<AgencyEntity>> = repo.observeAgencies()
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val allAgencyMembers: StateFlow<List<AgencyMemberEntity>> = repo.observeAllAgencyMembers()
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val families: StateFlow<List<FamilyEntity>> = repo.observeFamilies()
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val allFamilyMembers: StateFlow<List<FamilyMemberEntity>> = repo.observeAllFamilyMembers()
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val relations: StateFlow<List<UserRelationEntity>> = activeAccountId
        .flatMapLatest { id -> if (id == null) flowOf(emptyList()) else repo.observeRelations(id) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val directMessages: StateFlow<List<DirectMessageEntity>> = activeAccountId
        .flatMapLatest { id -> if (id == null) flowOf(emptyList()) else repo.observeDirectMessages(id) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val giftLogs: StateFlow<List<GiftLogEntity>> = repo.observeGiftLogs()
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val followedRoomIds: StateFlow<List<String>> = activeAccountId
        .flatMapLatest { id -> if (id == null) flowOf(emptyList()) else repo.observeFollowedRoomIds(id) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val cpRequests: StateFlow<List<CpRequestEntity>> = activeAccountId
        .flatMapLatest { id -> if (id == null) flowOf(emptyList()) else repo.observeCpRequests(id) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val micInvites: StateFlow<List<MicInviteEntity>> = activeAccountId
        .flatMapLatest { id -> if (id == null) flowOf(emptyList()) else repo.observeMicInvitesForUser(id) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val micSessionLogs: StateFlow<List<MicSessionLogEntity>> = activeAccountId
        .flatMapLatest { id -> if (id == null) flowOf(emptyList()) else repo.observeMicSessionLogs(id) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    private val _currentRoomId = MutableStateFlow<String?>(null)
    val currentRoomId: StateFlow<String?> = _currentRoomId.asStateFlow()

    val currentRoom: StateFlow<VoiceRoomEntity?> = combine(_currentRoomId, rooms) { rid, list ->
        if (rid == null) null else list.firstOrNull { it.id == rid }
    }.stateIn(viewModelScope, SharingStarted.Eagerly, null)

    val micSeats: StateFlow<List<MicSeatEntity>> = _currentRoomId
        .flatMapLatest { rid -> if (rid == null) flowOf(emptyList()) else repo.observeMicSeats(rid) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val roomMessages: StateFlow<List<RoomMessageEntity>> = _currentRoomId
        .flatMapLatest { rid -> if (rid == null) flowOf(emptyList()) else repo.observeMessages(rid) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val roomBans: StateFlow<List<RoomBanEntity>> = _currentRoomId
        .flatMapLatest { rid -> if (rid == null) flowOf(emptyList()) else repo.observeRoomBans(rid) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val roomPresences: StateFlow<List<RoomPresenceEntity>> = _currentRoomId
        .flatMapLatest { rid -> if (rid == null) flowOf(emptyList()) else repo.observeRoomPresences(rid) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    val roomCharisma: StateFlow<List<RoomUserCharismaEntity>> = _currentRoomId
        .flatMapLatest { rid -> if (rid == null) flowOf(emptyList()) else repo.observeRoomCharisma(rid) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, emptyList())

    private val _isRoomMinimized = MutableStateFlow(false)
    val isRoomMinimized: StateFlow<Boolean> = _isRoomMinimized.asStateFlow()

    private val _selectedTab = MutableStateFlow(MainTab.ROOMS)
    val selectedTab: StateFlow<MainTab> = _selectedTab.asStateFlow()

    private val _activeOverlay = MutableStateFlow(SubOverlay.NONE)
    val activeOverlay: StateFlow<SubOverlay> = _activeOverlay.asStateFlow()

    private val _storeInitialTab = MutableStateFlow(0)
    val storeInitialTab: StateFlow<Int> = _storeInitialTab.asStateFlow()

    private val _selectedUserProfile = MutableStateFlow<UserProfileEntity?>(null)
    val selectedUserProfile: StateFlow<UserProfileEntity?> = _selectedUserProfile.asStateFlow()

    private val _selectedChatPeer = MutableStateFlow<UserProfileEntity?>(null)
    val selectedChatPeer: StateFlow<UserProfileEntity?> = _selectedChatPeer.asStateFlow()

    private val _snackbarMessage = MutableStateFlow<String?>(null)
    val snackbarMessage: StateFlow<String?> = _snackbarMessage.asStateFlow()

    private val _entranceBanner = MutableStateFlow<EntranceBannerEvent?>(null)
    val entranceBanner: StateFlow<EntranceBannerEvent?> = _entranceBanner.asStateFlow()

    private val _giftBanner = MutableStateFlow<GiftBannerEvent?>(null)
    val giftBanner: StateFlow<GiftBannerEvent?> = _giftBanner.asStateFlow()

    private val _seatEmojiReactions = MutableStateFlow<Map<Int, Pair<String, Long>>>(emptyMap())
    val seatEmojiReactions: StateFlow<Map<Int, Pair<String, Long>>> = _seatEmojiReactions.asStateFlow()

    init {
        viewModelScope.launch {
            repo.bootstrap()
        }
        viewModelScope.launch {
            while (true) {
                delay(10_000L)
                repo.pruneExpiredRoomCharisma()
                val now = System.currentTimeMillis()
                _seatEmojiReactions.update { map -> map.filterValues { it.second > now } }
                val uid = activeAccountId.value
                val seats = micSeats.value
                if (uid != null && seats.any { it.occupantId == uid && !it.isMuted }) {
                    repo.recordMicDurationTick(uid, 10L)
                }
            }
        }
    }

    fun showSnackbar(msg: String) {
        _snackbarMessage.value = msg
        viewModelScope.launch {
            delay(3200L)
            if (_snackbarMessage.value == msg) _snackbarMessage.value = null
        }
    }

    fun dismissSnackbar() {
        _snackbarMessage.value = null
    }

    fun setSelectedTab(tab: MainTab) {
        _selectedTab.value = tab
    }

    fun setActiveOverlay(overlay: SubOverlay) {
        _activeOverlay.value = overlay
    }

    fun openStoreOverlay(tabIndex: Int = 0) {
        _storeInitialTab.value = tabIndex
        _activeOverlay.value = SubOverlay.STORE_VIP
    }

    fun openUserProfileDetail(profile: UserProfileEntity) {
        _selectedUserProfile.value = profile
        _activeOverlay.value = SubOverlay.PROFILE_DETAIL
    }

    fun openDirectChat(peer: UserProfileEntity?) {
        _selectedChatPeer.value = peer
        if (peer != null) {
            _activeOverlay.value = SubOverlay.IN_ROOM_CHAT
        } else if (_activeOverlay.value == SubOverlay.IN_ROOM_CHAT) {
            _activeOverlay.value = SubOverlay.NONE
        }
    }

    fun minimizeRoom() {
        _isRoomMinimized.value = true
    }

    fun restoreMinimizedRoom() {
        _isRoomMinimized.value = false
        _activeOverlay.value = SubOverlay.NONE
    }

    fun registerWithMasoudiId(
        displayName: String,
        email: String,
        password: String,
        phone: String,
        gender: String,
        country: String,
        avatarUri: String?,
    ) {
        viewModelScope.launch {
            val res = repo.registerWithMasoudiId(displayName, email, password, phone, gender, country, avatarUri)
            res.message?.let { showSnackbar(it) }
        }
    }

    fun signInWithMasoudiId(identifier: String, password: String) {
        viewModelScope.launch {
            val res = repo.signInWithMasoudiId(identifier, password)
            res.message?.let { showSnackbar(it) }
        }
    }

    fun signInWithGoogleEmail(email: String, name: String) {
        viewModelScope.launch {
            val res = repo.signInWithGoogleEmail(email, name)
            res.message?.let { showSnackbar(it) }
        }
    }

    fun signInWithPhoneNumber(phone: String, name: String) {
        viewModelScope.launch {
            val res = repo.signInWithPhoneNumber(phone, name)
            res.message?.let { showSnackbar(it) }
        }
    }

    fun signOut() {
        viewModelScope.launch {
            audioEngine.stopMicCapture()
            _currentRoomId.value = null
            _isRoomMinimized.value = false
            _activeOverlay.value = SubOverlay.NONE
            repo.signOut(activeAccountId.value)
        }
    }

    fun createAndEnterRoom(title: String, topic: String, country: String, bgIndex: Int, seatCount: Int, onDone: (Boolean) -> Unit = {}) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            val res = repo.createAndEnterRoom(uid, title, topic, country, bgIndex, seatCount)
            res.data?.let { room ->
                _currentRoomId.value = room.id
                _isRoomMinimized.value = false
                _activeOverlay.value = SubOverlay.NONE
                triggerEntranceUi()
            }
            res.message?.let { showSnackbar(it) }
            onDone(res.ok)
        }
    }

    fun enterRoom(roomId: String, pinAttempt: String? = null, onDone: (Boolean) -> Unit = {}) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            val res = repo.enterRoom(uid, roomId, pinAttempt)
            if (res.ok && res.data != null) {
                _currentRoomId.value = res.data.id
                _isRoomMinimized.value = false
                _activeOverlay.value = SubOverlay.NONE
                triggerEntranceUi()
            } else {
                res.message?.let { showSnackbar(it) }
            }
            onDone(res.ok)
        }
    }

    private fun triggerEntranceUi() {
        val user = userProfile.value ?: return
        if (!user.showEntryAndGiftEffects) return
        val veh = storeItems.value.firstOrNull { it.id == user.equippedVehicleId }
        if (user.vipLevel > 0 || veh != null) {
            audioEngine.playCue(SoundEffectCue.VIP_ENTRANCE, user.soundEffectsEnabled)
            val evt = EntranceBannerEvent(user.displayName, user.vipLevel, veh?.name, veh?.assetKey)
            _entranceBanner.value = evt
            viewModelScope.launch {
                delay(4200L)
                if (_entranceBanner.value == evt) _entranceBanner.value = null
            }
        }
    }

    fun leaveCurrentRoom() {
        val uid = activeAccountId.value
        val rid = _currentRoomId.value
        audioEngine.stopMicCapture()
        _currentRoomId.value = null
        _isRoomMinimized.value = false
        if (uid != null && rid != null) {
            viewModelScope.launch { repo.leaveRoom(uid, rid) }
        }
    }

    fun deleteRoom(roomId: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            val res = repo.deleteRoom(uid, roomId)
            if (res.ok && _currentRoomId.value == roomId) {
                audioEngine.stopMicCapture()
                _currentRoomId.value = null
            }
            res.message?.let { showSnackbar(it) }
        }
    }

    fun hopOnMic(seatIndex: Int) {
        val uid = activeAccountId.value ?: return
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch {
            val res = repo.hopOnMic(uid, rid, seatIndex)
            if (res.ok) {
                audioEngine.startMicCapture()
                audioEngine.playCue(SoundEffectCue.MIC_ON, userProfile.value?.soundEffectsEnabled ?: true)
            }
            res.message?.let { showSnackbar(it) }
        }
    }

    fun leaveSeat(seatIndex: Int) {
        val rid = _currentRoomId.value ?: return
        val mySeat = micSeats.value.firstOrNull { it.seatIndex == seatIndex }
        if (mySeat?.occupantId == activeAccountId.value || mySeat?.isLocalUser == true) {
            audioEngine.stopMicCapture()
        }
        viewModelScope.launch { repo.leaveSeat(rid, seatIndex) }
    }

    fun toggleLocalMicMute() {
        val uid = activeAccountId.value ?: return
        val rid = _currentRoomId.value ?: return
        val seat = micSeats.value.firstOrNull { it.occupantId == uid || it.isLocalUser } ?: return
        viewModelScope.launch {
            val res = repo.toggleSeatMute(rid, seat.seatIndex)
            if (res.data == true) {
                audioEngine.stopMicCapture()
            } else {
                audioEngine.startMicCapture()
                audioEngine.playCue(SoundEffectCue.MIC_ON, userProfile.value?.soundEffectsEnabled ?: true)
            }
        }
    }

    fun toggleSeatMute(seatIndex: Int) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch {
            val res = repo.toggleSeatMute(rid, seatIndex)
            res.message?.let { showSnackbar(it) }
        }
    }

    fun toggleSeatLock(seatIndex: Int) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch { repo.toggleSeatLock(rid, seatIndex) }
    }

    fun toggleSeatModerator(seatIndex: Int) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch { repo.toggleSeatModerator(rid, seatIndex) }
    }

    fun toggleSeatVipMode(seatIndex: Int) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch { repo.toggleSeatVipMode(rid, seatIndex) }
    }

    fun lockAllSeats(lock: Boolean) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch {
            repo.lockAllSeats(rid, lock)
            showSnackbar(if (lock) "تم قفل جميع المقاعد" else "تم فتح جميع المقاعد")
        }
    }

    fun muteAllSeats(mute: Boolean) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch {
            repo.muteAllSeats(rid, mute)
            showSnackbar(if (mute) "تم كتم جميع المايكات" else "تم فك الكتم عن الجميع")
        }
    }

    fun toggleSpeakerMute() {
        val next = !audioEngine.state.value.isSpeakerMuted
        audioEngine.setSpeakerMuted(next)
        showSnackbar(if (next) "تم كتم السماعة" else "تم تشغيل السماعة")
    }

    fun toggleMonitor() {
        val next = audioEngine.toggleMonitor()
        showSnackbar(if (next) "تم تشغيل مراقبة الصوت 🎧" else "تم إيقاف مراقبة الصوت")
    }

    fun sendRoomMessage(content: String) {
        val uid = activeAccountId.value ?: return
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch { repo.sendRoomMessage(uid, rid, content) }
    }

    fun clearRoomMessages() {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch { repo.clearRoomMessages(rid) }
    }

    fun triggerSeatEmoji(emoji: String) {
        val uid = activeAccountId.value ?: return
        val seat = micSeats.value.firstOrNull { it.occupantId == uid || it.isLocalUser } ?: return
        val expiresAt = System.currentTimeMillis() + 4500L
        _seatEmojiReactions.update { it + (seat.seatIndex to (emoji to expiresAt)) }
    }

    fun sendGiftInRoom(gift: GiftCatalogItem, targetSeatIndex: Int?, quantity: Int, sendToAllSeated: Boolean) {
        val uid = activeAccountId.value ?: return
        val rid = _currentRoomId.value ?: return
        val sender = userProfile.value ?: return
        viewModelScope.launch {
            val res = repo.sendGiftInRoom(uid, rid, gift, targetSeatIndex, quantity, sendToAllSeated)
            if (res.ok && res.data != null) {
                audioEngine.playCue(SoundEffectCue.GIFT, sender.soundEffectsEnabled)
                if (sender.showEntryAndGiftEffects) {
                    val recName = if (res.data.size > 1) "${res.data.size} أشخاص" else res.data.firstOrNull()?.displayName ?: "الغرفة"
                    val evt = GiftBannerEvent(sender.displayName, recName, gift.name, gift.emoji, quantity, gift.priceCoins * quantity)
                    _giftBanner.value = evt
                    launch {
                        delay(3800L)
                        if (_giftBanner.value == evt) _giftBanner.value = null
                    }
                }
            }
            res.message?.let { showSnackbar(it) }
        }
    }

    fun clearUserRoomCharisma(userId: String) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch { repo.clearUserRoomCharisma(rid, userId) }
    }

    fun saveRoomSettings(title: String, topic: String, seatCount: Int, pinCode: String?, allowPk: Boolean) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch {
            val res = repo.saveRoomSettings(rid, title, topic, seatCount, pinCode, allowPk)
            res.message?.let { showSnackbar(it) }
        }
    }

    fun updateRoomBackground(bgIndex: Int) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch { repo.updateRoomBackground(rid, bgIndex) }
    }

    fun updateRoomAvatar(uri: String) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch {
            repo.updateRoomAvatar(rid, uri)
            showSnackbar("تم تحديث صورة الغرفة ✓")
        }
    }

    fun toggleShowMicTarget() {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch { repo.toggleShowMicTarget(rid) }
    }

    fun startRoomPk(durationMinutes: Int, title: String, leftLabel: String, rightLabel: String) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch {
            val res = repo.startRoomPk(rid, durationMinutes, title, leftLabel, rightLabel)
            res.message?.let { showSnackbar(it) }
        }
    }

    fun finishRoomPk(announce: Boolean) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch { repo.finishRoomPk(rid, announce) }
    }

    fun toggleFollowRoom(roomId: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            val followed = repo.toggleFollowRoom(uid, roomId)
            showSnackbar(if (followed) "تمت متابعة الغرفة ✓" else "تم إلغاء متابعة الغرفة")
        }
    }

    fun sendMicInvite(toUserId: String, seatIndex: Int?) {
        val uid = activeAccountId.value ?: return
        val rid = _currentRoomId.value ?: return
        val chosenIdx = seatIndex ?: micSeats.value.firstOrNull { it.occupantId == null && !it.isLocked }?.seatIndex ?: return
        viewModelScope.launch {
            val res = repo.sendMicInvite(rid, uid, toUserId, chosenIdx)
            res.message?.let { showSnackbar(it) }
        }
    }

    fun acceptMicInvite(invite: MicInviteEntity) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            val res = repo.acceptMicInvite(invite, uid)
            if (res.ok) {
                audioEngine.startMicCapture()
            }
            res.message?.let { showSnackbar(it) }
        }
    }

    fun declineMicInvite(inviteId: String) {
        viewModelScope.launch { repo.declineMicInvite(inviteId) }
    }

    fun kickAndBanUser(targetUserId: String, targetName: String, targetCode: String) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch {
            repo.kickAndBanUser(rid, targetUserId, targetName, targetCode)
            showSnackbar("تم حظر $targetName من الغرفة")
        }
    }

    fun unbanUser(targetUserId: String) {
        val rid = _currentRoomId.value ?: return
        viewModelScope.launch {
            repo.unbanUser(rid, targetUserId)
            showSnackbar("تم رفع الحظر")
        }
    }

    fun reportRoom(roomId: String, reason: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            repo.reportRoom(roomId, uid, reason)
            showSnackbar("تم إرسال البلاغ للمراجعة ✓")
        }
    }

    fun rechargeCoins(pkg: CoinPackage) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.rechargeCoins(uid, pkg).message?.let { showSnackbar(it) } }
    }

    fun exchangeDiamondsToCoins(amount: Long) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.exchangeDiamondsToCoins(uid, amount).message?.let { showSnackbar(it) } }
    }

    fun transferCoinsToUser(targetCode: String, amount: Long) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.transferCoinsToUser(uid, targetCode, amount).message?.let { showSnackbar(it) } }
    }

    fun buyStoreItem(item: StoreItemEntity) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.buyStoreItem(uid, item).message?.let { showSnackbar(it) } }
    }

    fun equipStoreItem(item: StoreItemEntity) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.equipStoreItem(uid, item).message?.let { showSnackbar(it) } }
    }

    fun upgradeVip(level: Int) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.upgradeVip(uid, level).message?.let { showSnackbar(it) } }
    }

    fun claimDailyCheckIn() {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.claimDailyCheckIn(uid).message?.let { showSnackbar(it) } }
    }

    fun playLuckyWheel(betCoins: Long) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.playLuckyWheel(uid, betCoins).message?.let { showSnackbar(it) } }
    }

    fun updateProfile(displayName: String, bio: String, country: String, gender: String, onDone: (Boolean) -> Unit = {}) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            val res = repo.updateProfile(uid, displayName, bio, country, gender)
            res.message?.let { showSnackbar(it) }
            onDone(res.ok)
        }
    }

    fun updateAvatarUri(uri: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            repo.updateAvatarUri(uid, uri)
            showSnackbar("تم تحديث الصورة الشخصية ✓")
        }
    }

    fun followByCode(code: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.followByCode(uid, code).message?.let { showSnackbar(it) } }
    }

    fun toggleFriendByCode(code: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.toggleFriendByCode(uid, code).message?.let { showSnackbar(it) } }
    }

    fun toggleBlockByCode(code: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.toggleBlockByCode(uid, code).message?.let { showSnackbar(it) } }
    }

    fun sendDirectMessage(peerId: String, content: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            val res = repo.sendDirectMessage(uid, peerId, content)
            if (!res.ok) res.message?.let { showSnackbar(it) }
        }
    }

    fun createAgency(name: String, desc: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.createAgency(uid, name, desc).message?.let { showSnackbar(it) } }
    }

    fun joinAgencyByCode(code: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.joinAgencyByCode(uid, code).message?.let { showSnackbar(it) } }
    }

    fun leaveAgency() {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.leaveAgency(uid).message?.let { showSnackbar(it) } }
    }

    fun createFamily(name: String, slogan: String, emoji: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.createFamily(uid, name, slogan, emoji).message?.let { showSnackbar(it) } }
    }

    fun joinFamilyByCode(code: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.joinFamilyByCode(uid, code).message?.let { showSnackbar(it) } }
    }

    fun leaveFamily() {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.leaveFamily(uid).message?.let { showSnackbar(it) } }
    }

    fun sendCpRequest(code: String) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.sendCpRequest(uid, code).message?.let { showSnackbar(it) } }
    }

    fun acceptCpRequest(reqId: String) {
        viewModelScope.launch { repo.acceptCpRequest(reqId).message?.let { showSnackbar(it) } }
    }

    fun declineCpRequest(reqId: String) {
        viewModelScope.launch { repo.declineCpRequest(reqId) }
    }

    fun breakupCp() {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch { repo.breakupCp(uid).message?.let { showSnackbar(it) } }
    }

    fun updateSettings(
        showEntryAndGiftEffects: Boolean? = null,
        showMicSeatEffects: Boolean? = null,
        hideRoomChatText: Boolean? = null,
        notificationsEnabled: Boolean? = null,
        soundEffectsEnabled: Boolean? = null,
        language: String? = null,
    ) {
        val uid = activeAccountId.value ?: return
        viewModelScope.launch {
            repo.updateSettingsToggles(uid, showEntryAndGiftEffects, showMicSeatEffects, hideRoomChatText, notificationsEnabled, soundEffectsEnabled, language)
        }
    }

    fun encodePickedImageToDataUrl(context: Context, uri: Uri, onReady: (String) -> Unit) {
        viewModelScope.launch {
            val encoded = withContext(Dispatchers.IO) {
                try {
                    val stream = context.contentResolver.openInputStream(uri) ?: return@withContext null
                    val original = BitmapFactory.decodeStream(stream)
                    stream.close()
                    if (original == null) return@withContext null
                    val maxDim = 480f
                    val scale = minOf(1f, maxDim / maxOf(original.width, original.height))
                    val scaled = Bitmap.createScaledBitmap(
                        original,
                        (original.width * scale).toInt().coerceAtLeast(1),
                        (original.height * scale).toInt().coerceAtLeast(1),
                        true,
                    )
                    val out = ByteArrayOutputStream()
                    scaled.compress(Bitmap.CompressFormat.JPEG, 82, out)
                    "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
                } catch (_: Throwable) {
                    null
                }
            }
            if (encoded != null) onReady(encoded) else showSnackbar("تعذر تحميل الصورة")
        }
    }

    override fun onCleared() {
        audioEngine.release()
        super.onCleared()
    }
}
