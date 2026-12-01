package com.example.data.local

import androidx.compose.ui.graphics.Color
import com.example.R
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.security.MessageDigest
import java.util.Calendar
import java.util.UUID
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random

data class ActionResult<T>(
    val ok: Boolean,
    val message: String? = null,
    val data: T? = null,
)

data class GiftCatalogItem(
    val id: String,
    val name: String,
    val emoji: String,
    val priceCoins: Long,
    val category: String,
    val vipRequired: Int,
    val isFullScreenEffect: Boolean,
)

data class CoinPackage(
    val id: String,
    val coins: Long,
    val bonusCoins: Long,
    val priceLabel: String,
    val tag: String,
)

data class VipTierSpec(
    val id: String,
    val level: Int,
    val name: String,
    val priceCoins: Long,
    val colorHex: Long,
    val badgeLabel: String,
    val giftDiscountPercent: Int,
    val perks: List<String>,
)

data class RoomGifBackgroundSpec(
    val index: Int,
    val title: String,
    val subtitle: String,
    val rawResId: Int,
)

data class RankingEntry(
    val userId: String,
    val name: String,
    val code: String,
    val avatarIndex: Int,
    val avatarUri: String?,
    val frameId: String?,
    val vipLevel: Int,
    val level: Int,
    val score: Long,
    val gender: String,
)

data class RoomRankingEntry(
    val roomId: String,
    val roomTitle: String,
    val hostName: String,
    val avatarIndex: Int,
    val avatarUri: String?,
    val score: Long,
)

object SadaCatalog {
    val COUNTRIES: List<Pair<String, String>> = listOf(
        "السعودية" to "🇸🇦",
        "الإمارات" to "🇦🇪",
        "مصر" to "🇪🇬",
        "الكويت" to "🇰🇼",
        "قطر" to "🇶🇦",
        "الأردن" to "🇯🇴",
        "العراق" to "🇮🇶",
        "المغرب" to "🇲🇦",
        "عمان" to "🇴🇲",
    )

    val VIP_TIERS: List<VipTierSpec> = listOf(
        VipTierSpec("vip_1", 1, "VIP1 • الفارس", 1000L, 0xFFCD7F32, "VIP1", 3, listOf("شارة VIP1 المضيئة", "دخولية ترحيبية خفيفة", "خصم 3% على الهدايا")),
        VipTierSpec("vip_2", 2, "VIP2 • الأمير", 3000L, 0xFF94A3B8, "VIP2", 6, listOf("شارة VIP2 الفضية", "إطار مميز في قائمة المتصلين", "خصم 6% على الهدايا")),
        VipTierSpec("vip_3", 3, "VIP3 • القيصر", 8000L, 0xFFD99A1E, "VIP3", 10, listOf("شارة VIP3 الذهبية", "بنر دخول خاص للغرف", "أولوية في قائمة الغرفة", "خصم 10% على الهدايا")),
        VipTierSpec("vip_4", 4, "VIP4 • السلطان", 20000L, 0xFF0EA5E9, "VIP4", 15, listOf("شارة VIP4 الياقوتية", "تأثير دخولية متحرك", "مضاعفة نقاط الكاريزما", "خصم 15% على الهدايا")),
        VipTierSpec("vip_5", 5, "VIP5 • الإمبراطور", 50000L, 0xFF7C3AED, "VIP5", 20, listOf("تاج VIP5 الإمبراطوري", "مركبة شرفية خاصة", "حماية من الطرد الفوري", "خصم 20% على جميع الهدايا")),
    )

    val GIFTS: List<GiftCatalogItem> = listOf(
        GiftCatalogItem("gift_candy", "مصاصة الحلوى", "🍭", 9L, "الغرفة", 0, false),
        GiftCatalogItem("gift_rose", "وردة الحب", "🌹", 19L, "الغرفة", 0, false),
        GiftCatalogItem("gift_tea", "شاي الضيافة", "🍵", 29L, "الغرفة", 0, false),
        GiftCatalogItem("gift_kiss", "قبلة ملكية", "💋", 99L, "الغرفة", 0, false),
        GiftCatalogItem("gift_perfume", "عطر العود", "⚱️", 199L, "الغرفة", 0, false),
        GiftCatalogItem("gift_bouquet", "باقة الورد", "💐", 299L, "الغرفة", 0, false),
        GiftCatalogItem("gift_cake", "كيكة الاحتفال", "🎂", 499L, "الغرفة", 0, true),
        GiftCatalogItem("gift_lion", "أسد الصحراء", "🦁", 999L, "الغرفة", 0, true),
        GiftCatalogItem("gift_palace", "قصر الذهب", "🏰", 2999L, "الغرفة", 0, true),
        GiftCatalogItem("gift_yacht", "يخت الخليج", "🛥️", 4999L, "الغرفة", 0, true),
        GiftCatalogItem("gift_falcon", "صقر العروبة", "🦅", 6999L, "الغرفة", 0, true),
        GiftCatalogItem("gift_dragon", "تنين الأسطورة", "🐉", 9999L, "الغرفة", 0, true),
        GiftCatalogItem("gift_vip_ring", "خاتم الألماس", "💍", 1200L, "VIP", 1, true),
        GiftCatalogItem("gift_vip_crown", "تاج VIP الملكي", "👑", 2500L, "VIP", 2, true),
        GiftCatalogItem("gift_vip_scepter", "صولجان الإمبراطور", "🔱", 5500L, "VIP", 3, true),
        GiftCatalogItem("gift_vip_jet", "طائرة VIP الخاصة", "🛩️", 12000L, "VIP", 4, true),
        GiftCatalogItem("gift_sa", "نخلة المملكة", "🇸🇦", 150L, "الدول", 0, false),
        GiftCatalogItem("gift_ae", "برج العرب", "🇦🇪", 350L, "الدول", 0, true),
        GiftCatalogItem("gift_eg", "هرم النيل", "🇪🇬", 200L, "الدول", 0, false),
        GiftCatalogItem("gift_kw", "أبراج الكويت", "🇰🇼", 250L, "الدول", 0, false),
        GiftCatalogItem("gift_box", "صندوق الحظ", "🎁", 99L, "المتجر", 0, false),
        GiftCatalogItem("gift_gem", "جوهرة Masoudi", "💎", 399L, "المتجر", 0, true),
        GiftCatalogItem("gift_car", "سيارة رياضية", "🏎️", 1999L, "المتجر", 0, true),
        GiftCatalogItem("gift_rocket", "صاروخ الفضاء", "🚀", 3999L, "المتجر", 0, true),
    )

    val COIN_PACKAGES: List<CoinPackage> = listOf(
        CoinPackage("pkg_1", 500L, 50L, "$0.99", "بداية سريعة"),
        CoinPackage("pkg_2", 2000L, 300L, "$3.99", "الأكثر مبيعاً"),
        CoinPackage("pkg_3", 10000L, 2000L, "$17.99", "باقة الداعمين"),
        CoinPackage("pkg_4", 50000L, 12000L, "$79.99", "VIP ملكي"),
    )

    val ROOM_GIF_BACKGROUNDS: List<RoomGifBackgroundSpec> = listOf(
        RoomGifBackgroundSpec(0, "نيون الحفلات", "إضاءة سهرة", R.raw.bg_room_neon_party),
        RoomGifBackgroundSpec(1, "الذهب الملكي", "فخامة ذهبية", R.raw.bg_room_royal_gold),
        RoomGifBackgroundSpec(2, "قلوب رومانسية", "أجواء دافئة", R.raw.bg_room_romantic_hearts),
    )

    val SEEDED_STORE_ITEMS: List<StoreItemEntity> = listOf(
        StoreItemEntity("frame_gold_crown", "إطار التاج الذهبي", "هالة ملكية تدور حول صورتك الشخصية في كل الغرف", "FRAME", 600L, 0, 30, "شائع", "#F5B041", "gold_crown"),
        StoreItemEntity("frame_neon_cyber", "إطار النيون السماوي", "توهج سماوي متنبض يتفاعل مع صوتك على المايك", "FRAME", 1200L, 0, 30, "متفاعل", "#00E5FF", "neon_cyber"),
        StoreItemEntity("frame_emerald_phoenix", "إطار العنقاء الزمردي", "إطار أسطوري بأجنحة زمردية مضيئة", "FRAME", 2500L, 1, 30, "VIP1+", "#10B981", "emerald_phoenix"),
        StoreItemEntity("frame_rose_galaxy", "إطار مجرة الياقوت", "حلقات مجرية وردية وبنفسجية ساحرة", "FRAME", 4500L, 2, 30, "نادر", "#FF4081", "rose_galaxy"),
        StoreItemEntity("frame_imperial_dragon", "إطار الإمبراطور الذهبي", "أفخم إطار ذهبي ملكي مرصع بالنجوم", "FRAME", 9000L, 3, 30, "VIP3+", "#7C4DFF", "imperial_dragon"),
        StoreItemEntity("veh_desert_falcon", "مركبة صقر الصحراء", "دخولية فاخرة ببنر ذهبي يعلن حضورك في الغرفة", "VEHICLE", 1500L, 0, 30, "دخولية", "#F5B041", "desert_falcon"),
        StoreItemEntity("veh_royal_lambo", "لامبورغيني الملكية", "دخولية سيارة خارقة بمحرك ناري وشعار ذهبي", "VEHICLE", 3500L, 1, 30, "سوبر كار", "#FF4081", "royal_lambo"),
        StoreItemEntity("veh_cyber_jet", "مقاتلة السماء", "طائرة نفاثة تعبر الشاشة عند دخولك أي غرفة صوتية", "VEHICLE", 7000L, 2, 30, "VIP2+", "#00E5FF", "cyber_jet"),
        StoreItemEntity("veh_gold_yacht", "اليخت الذهبي", "دخولية اليخت الإمبراطوري مع أمواج ومؤثرات", "VEHICLE", 12000L, 3, 30, "VIP3+", "#FDE08D", "gold_yacht"),
        StoreItemEntity("veh_phoenix_dragon", "التنين المجنح الأسطوري", "أقوى دخولية في Masoudi تضيء الغرفة بالكامل", "VEHICLE", 25000L, 4, 30, "أسطوري", "#7C4DFF", "phoenix_dragon"),
    )

    fun cumulativeCoinsForLevel(level: Int): Long {
        val safe = level.coerceIn(1, 100)
        if (safe <= 1) return 0L
        val k = (safe - 1).toLong()
        return 1500L * k + 500L * k * (k - 1L)
    }

    fun calculateLevelFromTotalCoins(totalCoins: Long): Int {
        if (totalCoins <= 0L) return 1
        var lvl = 1
        while (lvl < 100 && totalCoins >= cumulativeCoinsForLevel(lvl + 1)) {
            lvl++
        }
        return lvl
    }

    fun coinsNeededForNextLevel(totalCoins: Long): Long {
        val lvl = calculateLevelFromTotalCoins(totalCoins)
        if (lvl >= 100) return 0L
        return max(0L, cumulativeCoinsForLevel(lvl + 1) - totalCoins)
    }

    fun progressInCurrentLevel(totalCoins: Long): Float {
        val lvl = calculateLevelFromTotalCoins(totalCoins)
        if (lvl >= 100) return 1f
        val start = cumulativeCoinsForLevel(lvl)
        val end = cumulativeCoinsForLevel(lvl + 1)
        val span = max(1L, end - start)
        return ((totalCoins - start).toFloat() / span.toFloat()).coerceIn(0f, 1f)
    }

    fun cpXpForLevel(level: Int): Long {
        val safe = level.coerceIn(1, 50)
        if (safe <= 1) return 0L
        val k = (safe - 1).toLong()
        return 800L * k + 350L * k * (k - 1L)
    }

    fun calculateCpLevelFromXp(xp: Long): Int {
        if (xp <= 0L) return 1
        var lvl = 1
        while (lvl < 50 && xp >= cpXpForLevel(lvl + 1)) {
            lvl++
        }
        return lvl
    }

    fun cpXpNeededForNextLevel(xp: Long): Long {
        val lvl = calculateCpLevelFromXp(xp)
        if (lvl >= 50) return 0L
        return max(0L, cpXpForLevel(lvl + 1) - xp)
    }

    fun cpProgressInCurrentLevel(xp: Long): Float {
        val lvl = calculateCpLevelFromXp(xp)
        if (lvl >= 50) return 1f
        val start = cpXpForLevel(lvl)
        val end = cpXpForLevel(lvl + 1)
        val span = max(1L, end - start)
        return ((xp - start).toFloat() / span.toFloat()).coerceIn(0f, 1f)
    }

    fun vipDiscountForLevel(vipLevel: Int): Int =
        VIP_TIERS.firstOrNull { it.level == vipLevel }?.giftDiscountPercent ?: 0

    fun vipColorForLevel(level: Int): Color = when (level) {
        1 -> Color(0xFFCD7F32)
        2 -> Color(0xFF94A3B8)
        3 -> Color(0xFFE5A122)
        4 -> Color(0xFF0EA5E9)
        5 -> Color(0xFF8B5CF6)
        else -> Color(0xFF7A7367)
    }

    fun avatarPaletteColor(index: Int): Color {
        val palette = listOf(
            Color(0xFFD99A1E),
            Color(0xFFE11D48),
            Color(0xFF0EA5E9),
            Color(0xFFF59E0B),
            Color(0xFF10B981),
            Color(0xFF7C3AED),
        )
        return palette[abs(index) % palette.size]
    }

    fun formatCompactNumber(value: Long): String = when {
        value >= 1_000_000L -> String.format("%.1fM", value / 1_000_000.0).replace(".0M", "M")
        value >= 1_000L -> String.format("%.1fK", value / 1_000.0).replace(".0K", "K")
        else -> value.toString()
    }

    fun startOfDayMillis(nowMs: Long = System.currentTimeMillis()): Long {
        val cal = Calendar.getInstance()
        cal.timeInMillis = nowMs
        cal.set(Calendar.HOUR_OF_DAY, 0)
        cal.set(Calendar.MINUTE, 0)
        cal.set(Calendar.SECOND, 0)
        cal.set(Calendar.MILLISECOND, 0)
        return cal.timeInMillis
    }

    fun computeWealthRankings(users: List<UserProfileEntity>, giftLogs: List<GiftLogEntity>): List<RankingEntry> {
        val byUser = mutableMapOf<String, Long>()
        for (log in giftLogs) {
            byUser[log.senderId] = (byUser[log.senderId] ?: 0L) + log.coinsSpent
        }
        return users.map { u ->
            val score = max(u.totalCoinsSpent, byUser[u.id] ?: 0L)
            RankingEntry(u.id, u.displayName, u.userCode, u.avatarIndex, u.avatarUri, u.equippedFrameId, u.vipLevel, u.wealthLevel, score, u.gender)
        }.filter { it.score > 0L }.sortedByDescending { it.score }
    }

    fun computeCharmRankings(users: List<UserProfileEntity>, giftLogs: List<GiftLogEntity>): List<RankingEntry> {
        val byUser = mutableMapOf<String, Long>()
        for (log in giftLogs) {
            byUser[log.recipientId] = (byUser[log.recipientId] ?: 0L) + log.diamondsAwarded
        }
        return users.map { u ->
            val score = max(u.totalDiamondsEarned, byUser[u.id] ?: 0L)
            RankingEntry(u.id, u.displayName, u.userCode, u.avatarIndex, u.avatarUri, u.equippedFrameId, u.vipLevel, u.charmLevel, score, u.gender)
        }.filter { it.score > 0L }.sortedByDescending { it.score }
    }

    fun computeRoom24hRankings(
        rooms: List<VoiceRoomEntity>,
        giftLogs: List<GiftLogEntity>,
        nowMs: Long = System.currentTimeMillis(),
    ): List<RoomRankingEntry> {
        val cutoff = nowMs - 24L * 60L * 60L * 1000L
        val scores = mutableMapOf<String, Long>()
        for (log in giftLogs) {
            if (log.timestamp >= cutoff) {
                scores[log.roomId] = (scores[log.roomId] ?: 0L) + log.coinsSpent
            }
        }
        return rooms.map { r ->
            RoomRankingEntry(r.id, r.title, r.hostName, r.hostAvatarIndex, r.roomAvatarUri ?: r.hostAvatarUri, scores[r.id] ?: 0L)
        }.filter { it.score > 0L }.sortedByDescending { it.score }
    }

    fun computeRoom24hSupportScore(
        roomId: String,
        giftLogs: List<GiftLogEntity>,
        nowMs: Long = System.currentTimeMillis(),
    ): Long {
        val cutoff = nowMs - 24L * 60L * 60L * 1000L
        return giftLogs.filter { it.roomId == roomId && it.timestamp >= cutoff }.sumOf { it.coinsSpent }
    }

    fun sha256Hex(raw: String): String {
        val bytes = MessageDigest.getInstance("SHA-256").digest(raw.toByteArray(Charsets.UTF_8))
        return bytes.joinToString("") { "%02x".format(it) }
    }
}

class SadaRepository(private val dao: SadaDao) {

    fun observeActiveAccountId(): Flow<String?> = dao.observeActiveAccountId()
    fun observeAccounts(): Flow<List<RegisteredAccountEntity>> = dao.observeAccounts()
    fun observeAllProfiles(): Flow<List<UserProfileEntity>> = dao.observeAllProfiles()
    fun observeProfile(id: String): Flow<UserProfileEntity?> = dao.observeProfile(id)
    fun observeRooms(): Flow<List<VoiceRoomEntity>> = dao.observeRooms()
    fun observeMicSeats(roomId: String): Flow<List<MicSeatEntity>> = dao.observeMicSeats(roomId)
    fun observeMessages(roomId: String): Flow<List<RoomMessageEntity>> = dao.observeMessages(roomId)
    fun observeStoreItems(): Flow<List<StoreItemEntity>> = dao.observeStoreItems()
    fun observeOwnedItems(ownerId: String): Flow<List<OwnedStoreItemEntity>> = dao.observeOwnedItems(ownerId)
    fun observeTransactions(ownerId: String): Flow<List<WalletTransactionEntity>> = dao.observeTransactions(ownerId)
    fun observeAgencies(): Flow<List<AgencyEntity>> = dao.observeAgencies()
    fun observeAllAgencyMembers(): Flow<List<AgencyMemberEntity>> = dao.observeAllAgencyMembers()
    fun observeRelations(ownerId: String): Flow<List<UserRelationEntity>> = dao.observeRelations(ownerId)
    fun observeRoomBans(roomId: String): Flow<List<RoomBanEntity>> = dao.observeRoomBans(roomId)
    fun observeDirectMessages(ownerId: String): Flow<List<DirectMessageEntity>> = dao.observeDirectMessages(ownerId)
    fun observeGiftLogs(): Flow<List<GiftLogEntity>> = dao.observeGiftLogs()
    fun observeFollowedRoomIds(userId: String): Flow<List<String>> =
        dao.observeFollowedRooms(userId).map { list -> list.map { it.roomId } }
    fun observeRoomPresences(roomId: String): Flow<List<RoomPresenceEntity>> = dao.observeRoomPresences(roomId)
    fun observeMicInvitesForUser(userId: String): Flow<List<MicInviteEntity>> = dao.observeMicInvitesForUser(userId)
    fun observeRoomCharisma(roomId: String): Flow<List<RoomUserCharismaEntity>> = dao.observeRoomCharisma(roomId)
    fun observeFamilies(): Flow<List<FamilyEntity>> = dao.observeFamilies()
    fun observeAllFamilyMembers(): Flow<List<FamilyMemberEntity>> = dao.observeAllFamilyMembers()
    fun observeCpRequests(userId: String): Flow<List<CpRequestEntity>> = dao.observeCpRequests(userId)
    fun observeMicSessionLogs(userId: String): Flow<List<MicSessionLogEntity>> = dao.observeMicSessionLogs(userId)

    suspend fun bootstrap() {
        dao.upsertStoreItems(SadaCatalog.SEEDED_STORE_ITEMS)
        dao.clearAllRoomPresences()
        dao.clearAllLocalMicSeats()
    }

    private fun makeId(prefix: String): String = "${prefix}_${UUID.randomUUID().toString().take(8)}"

    private suspend fun generateUniqueUserCode(): String {
        val used = dao.getAllProfiles().map { it.userCode }.toSet()
        repeat(60) {
            val code = (100000 + Random.nextInt(900000)).toString()
            if (code !in used) return code
        }
        return System.currentTimeMillis().toString().takeLast(6)
    }

    private suspend fun generateUniqueRoomId(): String {
        val used = dao.getAllRooms().map { it.id }.toSet()
        repeat(60) {
            val id = (10000 + Random.nextInt(90000)).toString()
            if (id !in used) return id
        }
        return System.currentTimeMillis().toString().takeLast(5)
    }

    private fun buildDefaultProfile(
        id: String,
        userCode: String,
        displayName: String,
        gender: String = "M",
        country: String = SadaCatalog.COUNTRIES.first().first,
        avatarUri: String? = null,
    ): UserProfileEntity = UserProfileEntity(
        id = id,
        userCode = userCode,
        displayName = displayName,
        bio = "مرحباً بكم في مساحتي الصوتية على Masoudi ✨",
        gender = gender,
        country = country,
        avatarIndex = abs(userCode.hashCode()) % 6,
        avatarUri = avatarUri,
        coins = 5000L,
        diamonds = 0L,
        wealthLevel = 1,
        charmLevel = 1,
        vipLevel = 0,
        vipExpiresAt = 0L,
        totalCoinsSpent = 0L,
        totalDiamondsEarned = 0L,
        equippedFrameId = null,
        equippedVehicleId = null,
        agencyId = null,
        agencyRole = "NONE",
        familyId = null,
        familyRole = "NONE",
        cpPartnerId = null,
        cpPartnerName = null,
        cpPartnerAvatarIndex = 0,
        cpPartnerAvatarUri = null,
        cpPartnerFrameId = null,
        cpLevel = 1,
        cpXp = 0L,
        cpStartedAt = 0L,
        lastFamilyRewardAt = 0L,
        followersCount = 0,
        followingCount = 0,
        friendsCount = 0,
        isOnline = true,
        lastCheckInAt = 0L,
        checkInStreak = 0,
        micTargetEnabled = true,
        micTargetProgress = 0,
        micTargetGoal = 1000,
        showEntryAndGiftEffects = true,
        showMicSeatEffects = true,
        hideRoomChatText = false,
        language = "ar",
        notificationsEnabled = true,
        soundEffectsEnabled = true,
    )

    suspend fun registerWithMasoudiId(
        displayName: String,
        email: String,
        password: String,
        phone: String,
        gender: String,
        country: String,
        avatarUri: String?,
    ): ActionResult<UserProfileEntity> {
        val cleanName = displayName.trim()
        val cleanEmail = email.trim().lowercase()
        if (cleanName.length < 2) return ActionResult(false, "أدخل اسماً لا يقل عن حرفين")
        if ("@" !in cleanEmail) return ActionResult(false, "أدخل بريداً إلكترونياً صحيحاً")
        if (password.length < 6) return ActionResult(false, "كلمة المرور يجب أن تكون 6 أحرف على الأقل")
        if (dao.getAccountByEmail(cleanEmail) != null) {
            return ActionResult(false, "هذا البريد مسجل بالفعل، جرّب تسجيل الدخول")
        }

        val id = makeId("acc")
        val code = generateUniqueUserCode()
        val now = System.currentTimeMillis()
        dao.upsertAccount(
            RegisteredAccountEntity(
                id = id,
                userCode = code,
                email = cleanEmail,
                phone = phone.trim(),
                passwordHash = SadaCatalog.sha256Hex(password),
                authProvider = "MASOUDI",
                createdAt = now,
            ),
        )
        val profile = buildDefaultProfile(id, code, cleanName, gender, country, avatarUri)
        dao.upsertProfile(profile)
        dao.insertTransaction(
            WalletTransactionEntity(makeId("tx"), id, "مكافأة الترحيب بالحساب الجديد", "ترحيب", 5000L, true, "COINS", now),
        )
        dao.setActiveSession(ActiveSessionEntity(1, id))
        return ActionResult(true, "تم إنشاء الحساب بنجاح! رقم ID الخاص بك: $code", profile)
    }

    suspend fun signInWithMasoudiId(identifier: String, password: String): ActionResult<UserProfileEntity> {
        val clean = identifier.trim()
        if (clean.isEmpty() || password.isEmpty()) return ActionResult(false, "أدخل المعرف أو البريد وكلمة المرور")
        val acc = dao.getAccountByEmail(clean.lowercase())
            ?: dao.getAccountByCode(clean)
            ?: dao.getAccountByPhone(clean)
            ?: return ActionResult(false, "الحساب غير موجود")
        if (acc.passwordHash.isNotEmpty() && acc.passwordHash != SadaCatalog.sha256Hex(password)) {
            return ActionResult(false, "كلمة المرور غير صحيحة")
        }
        val profile = dao.getProfile(acc.id) ?: return ActionResult(false, "ملف المستخدم غير موجود")
        dao.setActiveSession(ActiveSessionEntity(1, acc.id))
        return ActionResult(true, "أهلاً بعودتك يا ${profile.displayName}", profile)
    }

    suspend fun signInWithGoogleEmail(email: String, name: String): ActionResult<UserProfileEntity> {
        val cleanEmail = email.trim().lowercase()
        if ("@" !in cleanEmail) return ActionResult(false, "أدخل بريد Google صحيحاً")
        val existing = dao.getAccountByEmail(cleanEmail)
        if (existing != null) {
            val profile = dao.getProfile(existing.id) ?: return ActionResult(false, "تعذر تحميل الحساب")
            dao.setActiveSession(ActiveSessionEntity(1, existing.id))
            return ActionResult(true, "تم الدخول عبر Google: ${profile.displayName}", profile)
        }
        val id = makeId("acc")
        val code = generateUniqueUserCode()
        val now = System.currentTimeMillis()
        val displayName = name.trim().ifEmpty { cleanEmail.substringBefore("@") }
        dao.upsertAccount(RegisteredAccountEntity(id, code, cleanEmail, "", "", "GOOGLE", now))
        val profile = buildDefaultProfile(id, code, displayName)
        dao.upsertProfile(profile)
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), id, "مكافأة الترحيب عبر Google", "ترحيب", 5000L, true, "COINS", now))
        dao.setActiveSession(ActiveSessionEntity(1, id))
        return ActionResult(true, "تم إنشاء حسابك عبر Google • ID: $code", profile)
    }

    suspend fun signInWithPhoneNumber(phone: String, name: String): ActionResult<UserProfileEntity> {
        val cleanPhone = phone.trim()
        if (cleanPhone.length < 7) return ActionResult(false, "أدخل رقم هاتف صحيحاً")
        val existing = dao.getAccountByPhone(cleanPhone)
        if (existing != null) {
            val profile = dao.getProfile(existing.id) ?: return ActionResult(false, "تعذر تحميل الحساب")
            dao.setActiveSession(ActiveSessionEntity(1, existing.id))
            return ActionResult(true, "مرحباً ${profile.displayName}", profile)
        }
        val id = makeId("acc")
        val code = generateUniqueUserCode()
        val now = System.currentTimeMillis()
        val displayName = name.trim().ifEmpty { "عضو ${cleanPhone.takeLast(4)}" }
        dao.upsertAccount(RegisteredAccountEntity(id, code, "", cleanPhone, "", "PHONE", now))
        val profile = buildDefaultProfile(id, code, displayName)
        dao.upsertProfile(profile)
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), id, "مكافأة الترحيب برقم الهاتف", "ترحيب", 5000L, true, "COINS", now))
        dao.setActiveSession(ActiveSessionEntity(1, id))
        return ActionResult(true, "تم التسجيل برقم الهاتف • ID: $code", profile)
    }

    suspend fun signOut(currentUserId: String?) {
        if (currentUserId != null) {
            dao.deletePresenceForUser(currentUserId)
        }
        dao.clearAllLocalMicSeats()
        dao.setActiveSession(ActiveSessionEntity(1, null))
    }

    // ==================== Rooms & Seats ====================

    suspend fun createAndEnterRoom(
        userId: String,
        title: String,
        topic: String,
        country: String,
        backgroundIndex: Int,
        seatCount: Int,
    ): ActionResult<VoiceRoomEntity> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val existing = dao.getRoomByOwner(userId)
        if (existing != null) {
            return enterRoom(userId, existing.id, existing.pinCode)
        }
        val roomId = generateUniqueRoomId()
        val cleanTitle = title.trim().ifEmpty { "غرفة ${user.displayName}" }
        val cleanTopic = topic.trim().ifEmpty { "أهلاً وسهلاً بالجميع في غرفة Masoudi الصوتية ✨" }
        val safeSeats = if (seatCount == 12) 12 else 8
        val now = System.currentTimeMillis()
        val room = VoiceRoomEntity(
            id = roomId,
            title = cleanTitle,
            topic = cleanTopic,
            ownerId = user.id,
            hostName = user.displayName,
            hostAvatarIndex = user.avatarIndex,
            hostAvatarUri = user.avatarUri,
            roomAvatarUri = null,
            category = "دردشة",
            country = country,
            seatCount = safeSeats,
            onlineCount = 1,
            backgroundIndex = backgroundIndex.coerceIn(0, 2),
            pinCode = null,
            isLive = true,
            showMicTarget = true,
            allowPkInvite = true,
            pkActive = false,
            pkTitle = "تحدي PK",
            pkLeftLabel = "الفريق الأزرق",
            pkRightLabel = "الفريق الأحمر",
            pkLeftScore = 0L,
            pkRightScore = 0L,
            pkStartAt = 0L,
            pkEndAt = 0L,
            createdAt = now,
        )
        dao.upsertRoom(room)

        val seats = (0 until safeSeats).map { idx ->
            if (idx == 0) {
                MicSeatEntity("${roomId}_seat_0", roomId, 0, user.id, user.userCode, user.displayName, user.avatarIndex, user.avatarUri, user.equippedFrameId, user.vipLevel, isHost = true, isMuted = true, isLocked = false, isLocalUser = true, isModeratorSeat = false, isVipSeat = true, charismaPoints = 0L)
            } else {
                MicSeatEntity("${roomId}_seat_$idx", roomId, idx, null, null, null, 0, null, null, 0, isHost = false, isMuted = false, isLocked = false, isLocalUser = false, isModeratorSeat = false, isVipSeat = false, charismaPoints = 0L)
            }
        }
        dao.upsertMicSeats(seats)
        dao.deletePresenceForUser(user.id)
        dao.upsertRoomPresence(RoomPresenceEntity("${roomId}_${user.id}", roomId, user.id, now, now))
        dao.insertMessage(RoomMessageEntity(makeId("msg"), roomId, "system", "النظام", 0, 1, 1, 0, null, false, "مرحباً بكم في $cleanTitle • ID الغرفة: $roomId", "SYSTEM", null, now))
        return ActionResult(true, "تم إنشاء الغرفة #$roomId بنجاح", room)
    }

    suspend fun enterRoom(userId: String, roomId: String, pinAttempt: String? = null): ActionResult<VoiceRoomEntity> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val room = dao.getRoom(roomId) ?: return ActionResult(false, "الغرفة غير موجودة")
        if (dao.getRoomBan(roomId, userId) != null) return ActionResult(false, "تم حظرك من دخول هذه الغرفة")
        if (!room.pinCode.isNullOrEmpty() && room.ownerId != userId && room.pinCode != pinAttempt) {
            return ActionResult(false, "الرمز السري للغرفة غير صحيح")
        }
        val now = System.currentTimeMillis()
        dao.deletePresenceForUser(userId)
        dao.upsertRoomPresence(RoomPresenceEntity("${roomId}_$userId", roomId, userId, now, now))
        val presences = dao.getRoomPresences(roomId)
        val updatedRoom = room.copy(onlineCount = max(1, presences.size))
        dao.upsertRoom(updatedRoom)
        dao.insertMessage(
            RoomMessageEntity(
                makeId("msg"), roomId, user.id, user.displayName, user.vipLevel, user.wealthLevel, user.charmLevel, user.avatarIndex, user.avatarUri, room.ownerId == user.id,
                if (user.vipLevel > 0) "انضم ${user.displayName} (VIP${user.vipLevel}) إلى الغرفة ✨" else "انضم ${user.displayName} إلى الغرفة",
                "ENTRANCE", null, now,
            ),
        )
        return ActionResult(true, null, updatedRoom)
    }

    suspend fun leaveRoom(userId: String, roomId: String) {
        dao.vacateUserSeatInRoom(roomId, userId)
        dao.deletePresenceForUser(userId)
        val room = dao.getRoom(roomId) ?: return
        val presences = dao.getRoomPresences(roomId)
        dao.upsertRoom(room.copy(onlineCount = max(0, presences.size)))
    }

    suspend fun deleteRoom(userId: String, roomId: String): ActionResult<Unit> {
        val room = dao.getRoom(roomId) ?: return ActionResult(false, "الغرفة غير موجودة")
        if (room.ownerId != userId) return ActionResult(false, "فقط مالك الغرفة يمكنه حذفها")
        dao.deleteSeatsForRoom(roomId)
        dao.clearMessagesForRoom(roomId)
        dao.deleteRoom(roomId)
        return ActionResult(true, "تم حذف الغرفة بنجاح")
    }

    suspend fun hopOnMic(userId: String, roomId: String, seatIndex: Int): ActionResult<Boolean> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val seats = dao.getMicSeats(roomId)
        val target = seats.firstOrNull { it.seatIndex == seatIndex } ?: return ActionResult(false, "المقعد غير متاح")
        if (target.isLocked) return ActionResult(false, "هذا المقعد مقفل")
        if (target.occupantId != null && target.occupantId != userId) return ActionResult(false, "المقعد مشغول حالياً")
        if (target.isVipSeat && user.vipLevel <= 0 && !target.isHost) {
            return ActionResult(false, "هذا المقعد مخصص لأعضاء VIP فقط")
        }
        dao.vacateUserSeatInRoom(roomId, userId)
        val room = dao.getRoom(roomId)
        dao.upsertMicSeat(
            target.copy(
                occupantId = user.id,
                occupantCode = user.userCode,
                occupantName = user.displayName,
                avatarIndex = user.avatarIndex,
                avatarUri = user.avatarUri,
                frameId = user.equippedFrameId,
                vipLevel = user.vipLevel,
                isHost = room?.ownerId == user.id,
                isMuted = false,
                isLocalUser = true,
            ),
        )
        return ActionResult(true, "صعدت إلى المايك #${seatIndex + 1}", true)
    }

    suspend fun leaveSeat(roomId: String, seatIndex: Int) {
        val seats = dao.getMicSeats(roomId)
        val target = seats.firstOrNull { it.seatIndex == seatIndex } ?: return
        dao.upsertMicSeat(
            target.copy(
                occupantId = null, occupantCode = null, occupantName = null, avatarIndex = 0,
                avatarUri = null, frameId = null, vipLevel = 0, isHost = false, isMuted = false, isLocalUser = false,
            ),
        )
    }

    suspend fun toggleSeatMute(roomId: String, seatIndex: Int): ActionResult<Boolean> {
        val seats = dao.getMicSeats(roomId)
        val target = seats.firstOrNull { it.seatIndex == seatIndex } ?: return ActionResult(false, "المقعد غير موجود")
        val nextMuted = !target.isMuted
        dao.upsertMicSeat(target.copy(isMuted = nextMuted))
        return ActionResult(true, if (nextMuted) "تم كتم المايك" else "تم فتح المايك", nextMuted)
    }

    suspend fun toggleSeatLock(roomId: String, seatIndex: Int) {
        val target = dao.getMicSeats(roomId).firstOrNull { it.seatIndex == seatIndex } ?: return
        dao.upsertMicSeat(target.copy(isLocked = !target.isLocked))
    }

    suspend fun toggleSeatModerator(roomId: String, seatIndex: Int) {
        val target = dao.getMicSeats(roomId).firstOrNull { it.seatIndex == seatIndex } ?: return
        dao.upsertMicSeat(target.copy(isModeratorSeat = !target.isModeratorSeat))
    }

    suspend fun toggleSeatVipMode(roomId: String, seatIndex: Int) {
        val target = dao.getMicSeats(roomId).firstOrNull { it.seatIndex == seatIndex } ?: return
        dao.upsertMicSeat(target.copy(isVipSeat = !target.isVipSeat))
    }

    suspend fun lockAllSeats(roomId: String, lock: Boolean) {
        val seats = dao.getMicSeats(roomId)
        dao.upsertMicSeats(seats.map { if (it.seatIndex == 0) it else it.copy(isLocked = lock) })
    }

    suspend fun muteAllSeats(roomId: String, mute: Boolean) {
        val seats = dao.getMicSeats(roomId)
        dao.upsertMicSeats(seats.map { if (it.occupantId != null) it.copy(isMuted = mute) else it })
    }

    suspend fun sendRoomMessage(userId: String, roomId: String, content: String) {
        val user = dao.getProfile(userId) ?: return
        val room = dao.getRoom(roomId) ?: return
        val clean = content.trim()
        if (clean.isEmpty()) return
        dao.insertMessage(
            RoomMessageEntity(
                makeId("msg"), roomId, user.id, user.displayName, user.vipLevel, user.wealthLevel, user.charmLevel,
                user.avatarIndex, user.avatarUri, room.ownerId == user.id, clean, "CHAT", null, System.currentTimeMillis(),
            ),
        )
    }

    suspend fun clearRoomMessages(roomId: String) {
        dao.clearMessagesForRoom(roomId)
        dao.insertMessage(RoomMessageEntity(makeId("msg"), roomId, "system", "النظام", 0, 1, 1, 0, null, false, "تم مسح سجل الدردشة في الغرفة", "SYSTEM", null, System.currentTimeMillis()))
    }

    suspend fun sendGiftInRoom(
        senderId: String,
        roomId: String,
        gift: GiftCatalogItem,
        targetSeatIndex: Int?,
        quantity: Int,
        sendToAllSeated: Boolean,
    ): ActionResult<List<UserProfileEntity>> {
        val sender = dao.getProfile(senderId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val room = dao.getRoom(roomId) ?: return ActionResult(false, "الغرفة غير موجودة")
        if (sender.vipLevel < gift.vipRequired) return ActionResult(false, "هذه الهدية تتطلب عضوية VIP${gift.vipRequired}")
        val seats = dao.getMicSeats(roomId)
        val recipients: List<UserProfileEntity> = if (sendToAllSeated) {
            seats.mapNotNull { it.occupantId }.distinct().mapNotNull { dao.getProfile(it) }
                .ifEmpty { listOfNotNull(dao.getProfile(room.ownerId)) }
        } else if (targetSeatIndex != null) {
            val occ = seats.firstOrNull { it.seatIndex == targetSeatIndex }?.occupantId
            listOfNotNull((occ ?: room.ownerId).let { dao.getProfile(it) })
        } else {
            listOfNotNull(dao.getProfile(room.ownerId))
        }
        if (recipients.isEmpty()) return ActionResult(false, "لا يوجد مستلم على المايك")

        val safeQty = quantity.coerceIn(1, 99)
        val discountPct = SadaCatalog.vipDiscountForLevel(sender.vipLevel)
        val perUnit = max(1L, (gift.priceCoins * (100 - discountPct)) / 100L)
        val totalCost = perUnit * safeQty * recipients.size
        if (sender.coins < totalCost) return ActionResult(false, "رصيدك لا يكفي ($totalCost عملة)")

        val now = System.currentTimeMillis()
        val newCoins = sender.coins - totalCost
        val newSpent = sender.totalCoinsSpent + totalCost
        val updatedSender = sender.copy(
            coins = newCoins,
            totalCoinsSpent = newSpent,
            wealthLevel = SadaCatalog.calculateLevelFromTotalCoins(newSpent),
        )
        dao.upsertProfile(updatedSender)
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), sender.id, "إهداء ${gift.name} x${safeQty * recipients.size}", "هدايا", totalCost, false, "COINS", now))

        val perRecipCoins = perUnit * safeQty
        val perRecipDiamonds = max(1L, (perRecipCoins * 70L) / 100L)

        var leftPkDelta = 0L
        var rightPkDelta = 0L
        val half = room.seatCount / 2

        for (rec in recipients) {
            val recActual = dao.getProfile(rec.id) ?: continue
            val newDiamonds = recActual.diamonds + perRecipDiamonds
            val newEarned = recActual.totalDiamondsEarned + perRecipDiamonds
            dao.upsertProfile(
                recActual.copy(
                    diamonds = newDiamonds,
                    totalDiamondsEarned = newEarned,
                    charmLevel = SadaCatalog.calculateLevelFromTotalCoins(newEarned),
                ),
            )
            val existingCharisma = dao.getRoomCharismaForUser(roomId, recActual.id)
            val basePts = if (existingCharisma != null && existingCharisma.expiresAt > now) existingCharisma.points else 0L
            dao.upsertRoomCharisma(
                RoomUserCharismaEntity("${roomId}_${recActual.id}", roomId, recActual.id, basePts + perRecipCoins, existingCharisma?.windowStartAt ?: now, now + 24L * 3600L * 1000L),
            )
            dao.insertGiftLog(
                GiftLogEntity(
                    makeId("glog"), roomId, sender.id, sender.displayName, sender.avatarIndex, sender.avatarUri, sender.equippedFrameId,
                    recActual.id, recActual.displayName, recActual.avatarIndex, recActual.avatarUri, recActual.equippedFrameId,
                    gift.id, gift.name, gift.emoji, perRecipCoins, perRecipDiamonds, now,
                ),
            )
            if (room.pkActive) {
                val seatIdx = seats.firstOrNull { it.occupantId == recActual.id }?.seatIndex ?: 0
                if (seatIdx < half) leftPkDelta += perRecipCoins else rightPkDelta += perRecipCoins
            }
        }
        if (room.pkActive && (leftPkDelta > 0L || rightPkDelta > 0L)) {
            dao.upsertRoom(room.copy(pkLeftScore = room.pkLeftScore + leftPkDelta, pkRightScore = room.pkRightScore + rightPkDelta))
        }
        val namesSummary = if (recipients.size > 1) "${recipients.size} أشخاص" else recipients.first().displayName
        dao.insertMessage(
            RoomMessageEntity(makeId("msg"), roomId, sender.id, sender.displayName, sender.vipLevel, updatedSender.wealthLevel, updatedSender.charmLevel, sender.avatarIndex, sender.avatarUri, room.ownerId == sender.id, "أرسل ${gift.name} x$safeQty إلى $namesSummary", "GIFT", gift.emoji, now),
        )
        return ActionResult(true, "تم إرسال ${gift.name} x$safeQty ✓", recipients)
    }

    suspend fun clearUserRoomCharisma(roomId: String, userId: String) {
        dao.clearRoomCharismaForUser(roomId, userId)
    }

    suspend fun pruneExpiredRoomCharisma() {
        dao.deleteExpiredRoomCharisma(System.currentTimeMillis())
    }

    suspend fun saveRoomSettings(
        roomId: String,
        title: String,
        topic: String,
        seatCount: Int,
        pinCode: String?,
        allowPkInvite: Boolean,
    ): ActionResult<Unit> {
        val room = dao.getRoom(roomId) ?: return ActionResult(false, "الغرفة غير موجودة")
        val safeSeats = if (seatCount == 12) 12 else 8
        dao.upsertRoom(
            room.copy(
                title = title.trim().ifEmpty { room.title },
                topic = topic.trim().ifEmpty { room.topic },
                seatCount = safeSeats,
                pinCode = pinCode?.trim()?.takeIf { it.isNotEmpty() },
                allowPkInvite = allowPkInvite,
            ),
        )
        val existingSeats = dao.getMicSeats(roomId)
        if (safeSeats > existingSeats.size) {
            val extra = (existingSeats.size until safeSeats).map { idx ->
                MicSeatEntity("${roomId}_seat_$idx", roomId, idx, null, null, null, 0, null, null, 0, isHost = false, isMuted = false, isLocked = false, isLocalUser = false, isModeratorSeat = false, isVipSeat = false, charismaPoints = 0L)
            }
            dao.upsertMicSeats(extra)
        } else if (safeSeats < existingSeats.size) {
            dao.deleteSeatsFromIndex(roomId, safeSeats)
        }
        return ActionResult(true, "تم حفظ إعدادات الغرفة ✓")
    }

    suspend fun updateRoomBackground(roomId: String, bgIndex: Int) {
        val room = dao.getRoom(roomId) ?: return
        dao.upsertRoom(room.copy(backgroundIndex = bgIndex.coerceIn(0, 2)))
    }

    suspend fun updateRoomAvatar(roomId: String, uri: String) {
        val room = dao.getRoom(roomId) ?: return
        dao.upsertRoom(room.copy(roomAvatarUri = uri))
    }

    suspend fun toggleShowMicTarget(roomId: String) {
        val room = dao.getRoom(roomId) ?: return
        dao.upsertRoom(room.copy(showMicTarget = !room.showMicTarget))
    }

    suspend fun startRoomPk(roomId: String, durationMinutes: Int, title: String, leftLabel: String, rightLabel: String): ActionResult<Unit> {
        val room = dao.getRoom(roomId) ?: return ActionResult(false, "الغرفة غير موجودة")
        val now = System.currentTimeMillis()
        val end = now + durationMinutes.coerceIn(1, 30) * 60_000L
        dao.upsertRoom(
            room.copy(
                pkActive = true,
                pkTitle = title.trim().ifEmpty { "تحدي PK" },
                pkLeftLabel = leftLabel.trim().ifEmpty { "الفريق الأزرق" },
                pkRightLabel = rightLabel.trim().ifEmpty { "الفريق الأحمر" },
                pkLeftScore = 0L,
                pkRightScore = 0L,
                pkStartAt = now,
                pkEndAt = end,
            ),
        )
        return ActionResult(true, "بدأت مواجهة PK المباشرة! 🔥")
    }

    suspend fun finishRoomPk(roomId: String, announce: Boolean) {
        val room = dao.getRoom(roomId) ?: return
        if (!room.pkActive) return
        if (announce) {
            val winner = when {
                room.pkLeftScore > room.pkRightScore -> "فاز ${room.pkLeftLabel} (${room.pkLeftScore}) 🏆"
                room.pkRightScore > room.pkLeftScore -> "فاز ${room.pkRightLabel} (${room.pkRightScore}) 🏆"
                else -> "تعادل بين الفريقين (${room.pkLeftScore}) 🤝"
            }
            dao.insertMessage(RoomMessageEntity(makeId("msg"), roomId, "system", "نتيجة PK", 0, 1, 1, 0, null, false, winner, "SYSTEM", null, System.currentTimeMillis()))
        }
        dao.upsertRoom(room.copy(pkActive = false))
    }

    suspend fun toggleFollowRoom(userId: String, roomId: String): Boolean {
        val existing = dao.getFollowedRoom(userId, roomId)
        return if (existing != null) {
            dao.deleteFollowRoom(userId, roomId)
            false
        } else {
            dao.insertFollowRoom(FollowRoomEntity("${userId}_$roomId", userId, roomId, System.currentTimeMillis()))
            true
        }
    }

    suspend fun sendMicInvite(roomId: String, fromUserId: String, toUserId: String, seatIndex: Int): ActionResult<Unit> {
        val from = dao.getProfile(fromUserId) ?: return ActionResult(false, "خطأ")
        dao.insertMicInvite(MicInviteEntity(makeId("inv"), roomId, fromUserId, from.displayName, toUserId, seatIndex, System.currentTimeMillis()))
        return ActionResult(true, "تم إرسال دعوة المايك")
    }

    suspend fun acceptMicInvite(invite: MicInviteEntity, userId: String): ActionResult<Boolean> {
        dao.deleteMicInvite(invite.id)
        return hopOnMic(userId, invite.roomId, invite.seatIndex)
    }

    suspend fun declineMicInvite(inviteId: String) {
        dao.deleteMicInvite(inviteId)
    }

    suspend fun kickAndBanUser(roomId: String, targetUserId: String, targetName: String, targetCode: String) {
        dao.vacateUserSeatInRoom(roomId, targetUserId)
        dao.insertRoomBan(RoomBanEntity("${roomId}_$targetUserId", roomId, targetUserId, targetName, targetCode, System.currentTimeMillis()))
    }

    suspend fun unbanUser(roomId: String, targetUserId: String) {
        dao.deleteRoomBan(roomId, targetUserId)
    }

    suspend fun reportRoom(roomId: String, reporterId: String, reason: String) {
        dao.insertRoomReport(RoomReportEntity(makeId("rep"), roomId, reporterId, reason, System.currentTimeMillis()))
    }

    // ==================== Wallet, Store & VIP ====================

    suspend fun rechargeCoins(userId: String, pkg: CoinPackage): ActionResult<Long> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val total = pkg.coins + pkg.bonusCoins
        val updated = user.copy(coins = user.coins + total)
        dao.upsertProfile(updated)
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), userId, "شحن باقة ${pkg.tag} (${pkg.priceLabel})", "شحن", total, true, "COINS", System.currentTimeMillis()))
        return ActionResult(true, "تم شحن $total عملة بنجاح! 🪙", updated.coins)
    }

    suspend fun exchangeDiamondsToCoins(userId: String, diamondAmount: Long): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        if (diamondAmount <= 0L) return ActionResult(false, "أدخل كمية صحيحة")
        if (user.diamonds < diamondAmount) return ActionResult(false, "رصيد الألماس غير كافٍ")
        val coinsGained = max(1L, (diamondAmount * 80L) / 100L)
        dao.upsertProfile(user.copy(diamonds = user.diamonds - diamondAmount, coins = user.coins + coinsGained))
        val now = System.currentTimeMillis()
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), userId, "تحويل ألماس إلى عملات", "تحويل", diamondAmount, false, "DIAMONDS", now))
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), userId, "استبدال ألماس بعملات", "تحويل", coinsGained, true, "COINS", now))
        return ActionResult(true, "تم تحويل $diamondAmount 💎 إلى $coinsGained 🪙")
    }

    suspend fun transferCoinsToUser(senderId: String, targetCode: String, amount: Long): ActionResult<Unit> {
        val sender = dao.getProfile(senderId) ?: return ActionResult(false, "سجل الدخول أولاً")
        if (amount <= 0L) return ActionResult(false, "أدخل مبلغاً صحيحاً")
        if (sender.coins < amount) return ActionResult(false, "رصيدك غير كافٍ")
        val recipient = dao.getProfileByCode(targetCode.trim()) ?: return ActionResult(false, "لم يتم العثور على المستخدم بهذا المعرف")
        if (recipient.id == senderId) return ActionResult(false, "لا يمكنك التحويل لنفسك")
        val now = System.currentTimeMillis()
        dao.upsertProfile(sender.copy(coins = sender.coins - amount))
        dao.upsertProfile(recipient.copy(coins = recipient.coins + amount))
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), senderId, "تحويل عملات إلى ${recipient.displayName}", "تحويل", amount, false, "COINS", now))
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), recipient.id, "استلام تحويل من ${sender.displayName}", "تحويل", amount, true, "COINS", now))
        return ActionResult(true, "تم تحويل $amount 🪙 إلى ${recipient.displayName}")
    }

    suspend fun buyStoreItem(userId: String, item: StoreItemEntity): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        if (user.vipLevel < item.vipRequired) return ActionResult(false, "يتطلب عضوية VIP${item.vipRequired}")
        if (user.coins < item.priceCoins) return ActionResult(false, "رصيدك لا يكفي (${item.priceCoins} عملة)")
        val now = System.currentTimeMillis()
        val newSpent = user.totalCoinsSpent + item.priceCoins
        val updatedUser = user.copy(
            coins = user.coins - item.priceCoins,
            totalCoinsSpent = newSpent,
            wealthLevel = SadaCatalog.calculateLevelFromTotalCoins(newSpent),
            equippedFrameId = if (item.category == "FRAME") item.id else user.equippedFrameId,
            equippedVehicleId = if (item.category == "VEHICLE") item.id else user.equippedVehicleId,
        )
        dao.upsertProfile(updatedUser)
        dao.upsertOwnedItem(OwnedStoreItemEntity("${userId}_${item.id}", userId, item.id, item.category, true, now, now + item.durationDays * 86_400_000L))
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), userId, "شراء ${item.name}", "المتجر", item.priceCoins, false, "COINS", now))
        return ActionResult(true, "تم شراء وتجهيز ${item.name} ✓")
    }

    suspend fun equipStoreItem(userId: String, item: StoreItemEntity): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        dao.upsertProfile(
            user.copy(
                equippedFrameId = if (item.category == "FRAME") item.id else user.equippedFrameId,
                equippedVehicleId = if (item.category == "VEHICLE") item.id else user.equippedVehicleId,
            ),
        )
        return ActionResult(true, "تم تجهيز ${item.name} ✓")
    }

    suspend fun upgradeVip(userId: String, level: Int): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val tier = SadaCatalog.VIP_TIERS.firstOrNull { it.level == level } ?: return ActionResult(false, "المستوى غير متاح")
        if (user.vipLevel >= tier.level) return ActionResult(false, "أنت بالفعل على هذا المستوى أو أعلى")
        if (user.coins < tier.priceCoins) return ActionResult(false, "رصيدك لا يكفي (${tier.priceCoins} عملة)")
        val now = System.currentTimeMillis()
        val newSpent = user.totalCoinsSpent + tier.priceCoins
        dao.upsertProfile(
            user.copy(
                coins = user.coins - tier.priceCoins,
                totalCoinsSpent = newSpent,
                wealthLevel = SadaCatalog.calculateLevelFromTotalCoins(newSpent),
                vipLevel = tier.level,
                vipExpiresAt = now + 30L * 86_400_000L,
            ),
        )
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), userId, "تفعيل عضوية ${tier.name}", "VIP", tier.priceCoins, false, "COINS", now))
        return ActionResult(true, "مبارك! تم تفعيل ${tier.name} 👑")
    }

    suspend fun claimDailyCheckIn(userId: String): ActionResult<Long> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val now = System.currentTimeMillis()
        val todayStart = SadaCatalog.startOfDayMillis(now)
        if (user.lastCheckInAt >= todayStart) return ActionResult(false, "لقد استلمت مكافأة اليوم بالفعل، عد غداً!")
        val streak = user.checkInStreak + 1
        val reward = 150L + min(streak, 7) * 50L
        dao.upsertProfile(user.copy(coins = user.coins + reward, lastCheckInAt = now, checkInStreak = streak))
        dao.insertTransaction(WalletTransactionEntity(makeId("tx"), userId, "مكافأة تسجيل الدخول اليومي (يوم $streak)", "مكافأة", reward, true, "COINS", now))
        return ActionResult(true, "تم إضافة $reward عملة لمحفظتك! 🎁", reward)
    }

    suspend fun playLuckyWheel(userId: String, betCoins: Long): ActionResult<Long> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        if (betCoins <= 0L || user.coins < betCoins) return ActionResult(false, "رصيدك غير كافٍ للدوران")
        val multipliers = listOf(0.0, 0.5, 1.0, 1.5, 2.0, 3.0, 5.0)
        val winMult = multipliers[Random.nextInt(multipliers.size)]
        val payout = (betCoins * winMult).toLong()
        val now = System.currentTimeMillis()
        val newSpent = user.totalCoinsSpent + betCoins
        dao.upsertProfile(
            user.copy(
                coins = user.coins - betCoins + payout,
                totalCoinsSpent = newSpent,
                wealthLevel = SadaCatalog.calculateLevelFromTotalCoins(newSpent),
            ),
        )
        if (payout > 0L) {
            dao.insertTransaction(WalletTransactionEntity(makeId("tx"), userId, "ربح عجلة الحظ (x$winMult)", "عجلة الحظ", payout, true, "COINS", now))
        }
        return ActionResult(
            true,
            if (payout >= betCoins) "مبروك! ربحت $payout عملة 🎉" else if (payout > 0) "استرداد $payout عملة" else "حظاً أوفر في المرة القادمة!",
            payout,
        )
    }

    // ==================== Profile, Relations, Chat ====================

    suspend fun updateProfile(userId: String, displayName: String, bio: String, country: String, gender: String): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        dao.upsertProfile(user.copy(displayName = displayName.trim().ifEmpty { user.displayName }, bio = bio.trim(), country = country, gender = gender))
        return ActionResult(true, "تم تحديث الملف الشخصي ✓")
    }

    suspend fun updateAvatarUri(userId: String, uri: String) {
        val user = dao.getProfile(userId) ?: return
        dao.upsertProfile(user.copy(avatarUri = uri))
    }

    suspend fun followByCode(userId: String, targetCode: String): ActionResult<Unit> {
        val target = dao.getProfileByCode(targetCode) ?: return ActionResult(false, "المستخدم غير موجود")
        if (target.id == userId) return ActionResult(false, "لا يمكنك متابعة نفسك")
        val me = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val rel = dao.getRelation(userId, target.id)
        val nextFollow = !(rel?.isFollowing ?: false)
        dao.upsertRelation(
            UserRelationEntity("${userId}_${target.id}", userId, target.id, target.displayName, target.userCode, target.avatarIndex, target.avatarUri, target.vipLevel, nextFollow, rel?.isFriend ?: false, rel?.isBlocked ?: false, System.currentTimeMillis()),
        )
        val delta = if (nextFollow) 1 else -1
        dao.upsertProfile(me.copy(followingCount = max(0, me.followingCount + delta)))
        dao.upsertProfile(target.copy(followersCount = max(0, target.followersCount + delta)))
        return ActionResult(true, if (nextFollow) "تمت متابعة ${target.displayName} ✓" else "تم إلغاء المتابعة")
    }

    suspend fun toggleFriendByCode(userId: String, targetCode: String): ActionResult<Unit> {
        val target = dao.getProfileByCode(targetCode) ?: return ActionResult(false, "المستخدم غير موجود")
        if (target.id == userId) return ActionResult(false, "لا يمكنك إضافة نفسك")
        val me = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val rel = dao.getRelation(userId, target.id)
        val nextFriend = !(rel?.isFriend ?: false)
        dao.upsertRelation(
            UserRelationEntity("${userId}_${target.id}", userId, target.id, target.displayName, target.userCode, target.avatarIndex, target.avatarUri, target.vipLevel, rel?.isFollowing ?: false, nextFriend, rel?.isBlocked ?: false, System.currentTimeMillis()),
        )
        val delta = if (nextFriend) 1 else -1
        dao.upsertProfile(me.copy(friendsCount = max(0, me.friendsCount + delta)))
        dao.upsertProfile(target.copy(friendsCount = max(0, target.friendsCount + delta)))
        return ActionResult(true, if (nextFriend) "تمت إضافة ${target.displayName} للأصدقاء ✓" else "تمت إزالة الصديق")
    }

    suspend fun toggleBlockByCode(userId: String, targetCode: String): ActionResult<Unit> {
        val target = dao.getProfileByCode(targetCode) ?: return ActionResult(false, "المستخدم غير موجود")
        val rel = dao.getRelation(userId, target.id)
        val nextBlock = !(rel?.isBlocked ?: false)
        dao.upsertRelation(
            UserRelationEntity("${userId}_${target.id}", userId, target.id, target.displayName, target.userCode, target.avatarIndex, target.avatarUri, target.vipLevel, rel?.isFollowing ?: false, rel?.isFriend ?: false, nextBlock, System.currentTimeMillis()),
        )
        return ActionResult(true, if (nextBlock) "تم حظر ${target.displayName}" else "تم إلغاء الحظر")
    }

    suspend fun sendDirectMessage(userId: String, peerId: String, content: String): ActionResult<Unit> {
        val peer = dao.getProfile(peerId) ?: return ActionResult(false, "المستخدم غير موجود")
        val clean = content.trim()
        if (clean.isEmpty()) return ActionResult(false, "اكتب رسالة أولاً")
        dao.insertDirectMessage(
            DirectMessageEntity(makeId("dm"), userId, peer.id, peer.displayName, peer.userCode, peer.avatarIndex, peer.avatarUri, peer.vipLevel, userId, clean, System.currentTimeMillis()),
        )
        return ActionResult(true)
    }

    // ==================== Agency, Family & CP ====================

    suspend fun createAgency(userId: String, name: String, description: String): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        if (user.agencyId != null) return ActionResult(false, "أنت منضم بالفعل إلى وكالة")
        val cleanName = name.trim()
        if (cleanName.length < 2) return ActionResult(false, "أدخل اسم وكالة صحيحاً")
        val agencyId = makeId("ag")
        val code = "AG${1000 + Random.nextInt(9000)}"
        dao.upsertAgency(AgencyEntity(agencyId, cleanName, code, userId, user.displayName, 1, 15, 1, 0L, 0L, true, description.trim().ifEmpty { "وكالة رسمية على Masoudi" }))
        dao.upsertAgencyMember(AgencyMemberEntity("${agencyId}_$userId", agencyId, userId, user.userCode, user.displayName, user.avatarIndex, user.avatarUri, "OWNER", 0L, 0f, 0L, true))
        dao.upsertProfile(user.copy(agencyId = agencyId, agencyRole = "OWNER"))
        return ActionResult(true, "تم تأسيس الوكالة بكود $code ✓")
    }

    suspend fun joinAgencyByCode(userId: String, code: String): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        if (user.agencyId != null) return ActionResult(false, "أنت منضم بالفعل إلى وكالة")
        val agency = dao.getAgencyByCode(code.trim().uppercase()) ?: return ActionResult(false, "كود الوكالة غير صحيح")
        dao.upsertAgency(agency.copy(memberCount = agency.memberCount + 1))
        dao.upsertAgencyMember(AgencyMemberEntity("${agency.id}_$userId", agency.id, userId, user.userCode, user.displayName, user.avatarIndex, user.avatarUri, "HOST", 0L, 0f, 0L, true))
        dao.upsertProfile(user.copy(agencyId = agency.id, agencyRole = "HOST"))
        return ActionResult(true, "تم الانضمام لوكالة ${agency.name} ✓")
    }

    suspend fun leaveAgency(userId: String): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val agencyId = user.agencyId ?: return ActionResult(false, "أنت غير منضم لوكالة")
        dao.removeAgencyMember(agencyId, userId)
        val ag = dao.getAgency(agencyId)
        if (ag != null) dao.upsertAgency(ag.copy(memberCount = max(0, ag.memberCount - 1)))
        dao.upsertProfile(user.copy(agencyId = null, agencyRole = "NONE"))
        return ActionResult(true, "تمت مغادرة الوكالة")
    }

    suspend fun createFamily(userId: String, name: String, slogan: String, emblemEmoji: String): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        if (user.familyId != null) return ActionResult(false, "أنت عضو في عائلة بالفعل")
        val cleanName = name.trim()
        if (cleanName.length < 2) return ActionResult(false, "أدخل اسم العائلة")
        val famId = makeId("fam")
        val code = "FM${1000 + Random.nextInt(9000)}"
        val now = System.currentTimeMillis()
        dao.upsertFamily(FamilyEntity(famId, cleanName, code, slogan.trim().ifEmpty { "عائلة واحدة على Masoudi" }, emblemEmoji.ifEmpty { "🏰" }, userId, user.displayName, 1, 1, 0L, 200L, now))
        dao.upsertFamilyMember(FamilyMemberEntity("${famId}_$userId", famId, userId, user.userCode, user.displayName, user.avatarIndex, user.avatarUri, user.vipLevel, user.wealthLevel, 0L, "LEADER", now))
        dao.upsertProfile(user.copy(familyId = famId, familyRole = "LEADER"))
        return ActionResult(true, "تم إنشاء العائلة بكود $code ✓")
    }

    suspend fun joinFamilyByCode(userId: String, code: String): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        if (user.familyId != null) return ActionResult(false, "أنت عضو في عائلة بالفعل")
        val fam = dao.getFamilyByCode(code.trim().uppercase()) ?: return ActionResult(false, "كود العائلة غير موجود")
        val now = System.currentTimeMillis()
        dao.upsertFamily(fam.copy(memberCount = fam.memberCount + 1))
        dao.upsertFamilyMember(FamilyMemberEntity("${fam.id}_$userId", fam.id, userId, user.userCode, user.displayName, user.avatarIndex, user.avatarUri, user.vipLevel, user.wealthLevel, 0L, "MEMBER", now))
        dao.upsertProfile(user.copy(familyId = fam.id, familyRole = "MEMBER"))
        return ActionResult(true, "انضممت إلى عائلة ${fam.name} ✓")
    }

    suspend fun leaveFamily(userId: String): ActionResult<Unit> {
        val user = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val famId = user.familyId ?: return ActionResult(false, "أنت لست في عائلة")
        dao.deleteFamilyMember(famId, userId)
        val fam = dao.getFamily(famId)
        if (fam != null) dao.upsertFamily(fam.copy(memberCount = max(0, fam.memberCount - 1)))
        dao.upsertProfile(user.copy(familyId = null, familyRole = "NONE"))
        return ActionResult(true, "تمت مغادرة العائلة")
    }

    suspend fun sendCpRequest(userId: String, targetCode: String): ActionResult<Unit> {
        val me = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        if (me.cpPartnerId != null) return ActionResult(false, "لديك شريك CP بالفعل")
        val target = dao.getProfileByCode(targetCode.trim()) ?: return ActionResult(false, "لم يتم العثور على المستخدم")
        if (target.id == userId) return ActionResult(false, "لا يمكنك إرسال طلب لنفسك")
        if (target.cpPartnerId != null) return ActionResult(false, "هذا المستخدم مرتبط بشريك CP بالفعل")
        dao.upsertCpRequest(
            CpRequestEntity(makeId("cpreq"), me.id, me.displayName, me.userCode, me.avatarIndex, me.avatarUri, me.equippedFrameId, target.id, target.displayName, target.userCode, "PENDING", System.currentTimeMillis()),
        )
        return ActionResult(true, "تم إرسال طلب ارتباط CP إلى ${target.displayName} 💞")
    }

    suspend fun acceptCpRequest(reqId: String): ActionResult<Unit> {
        val req = dao.getCpRequest(reqId) ?: return ActionResult(false, "الطلب غير موجود")
        val fromUser = dao.getProfile(req.fromUserId) ?: return ActionResult(false, "المرسل غير موجود")
        val toUser = dao.getProfile(req.toUserId) ?: return ActionResult(false, "المستلم غير موجود")
        val now = System.currentTimeMillis()
        dao.upsertProfile(fromUser.copy(cpPartnerId = toUser.id, cpPartnerName = toUser.displayName, cpPartnerAvatarIndex = toUser.avatarIndex, cpPartnerAvatarUri = toUser.avatarUri, cpPartnerFrameId = toUser.equippedFrameId, cpLevel = 1, cpXp = 0L, cpStartedAt = now))
        dao.upsertProfile(toUser.copy(cpPartnerId = fromUser.id, cpPartnerName = fromUser.displayName, cpPartnerAvatarIndex = fromUser.avatarIndex, cpPartnerAvatarUri = fromUser.avatarUri, cpPartnerFrameId = fromUser.equippedFrameId, cpLevel = 1, cpXp = 0L, cpStartedAt = now))
        dao.deleteCpRequest(reqId)
        return ActionResult(true, "مبارك! تم الارتباط كشريكي CP 💞")
    }

    suspend fun declineCpRequest(reqId: String) {
        dao.deleteCpRequest(reqId)
    }

    suspend fun breakupCp(userId: String): ActionResult<Unit> {
        val me = dao.getProfile(userId) ?: return ActionResult(false, "سجل الدخول أولاً")
        val partnerId = me.cpPartnerId ?: return ActionResult(false, "لا يوجد ارتباط حالي")
        val partner = dao.getProfile(partnerId)
        dao.upsertProfile(me.copy(cpPartnerId = null, cpPartnerName = null, cpPartnerAvatarIndex = 0, cpPartnerAvatarUri = null, cpPartnerFrameId = null, cpLevel = 1, cpXp = 0L, cpStartedAt = 0L))
        if (partner != null) {
            dao.upsertProfile(partner.copy(cpPartnerId = null, cpPartnerName = null, cpPartnerAvatarIndex = 0, cpPartnerAvatarUri = null, cpPartnerFrameId = null, cpLevel = 1, cpXp = 0L, cpStartedAt = 0L))
        }
        return ActionResult(true, "تم فك ارتباط CP")
    }

    suspend fun updateSettingsToggles(
        userId: String,
        showEntryAndGiftEffects: Boolean? = null,
        showMicSeatEffects: Boolean? = null,
        hideRoomChatText: Boolean? = null,
        notificationsEnabled: Boolean? = null,
        soundEffectsEnabled: Boolean? = null,
        language: String? = null,
    ) {
        val user = dao.getProfile(userId) ?: return
        dao.upsertProfile(
            user.copy(
                showEntryAndGiftEffects = showEntryAndGiftEffects ?: user.showEntryAndGiftEffects,
                showMicSeatEffects = showMicSeatEffects ?: user.showMicSeatEffects,
                hideRoomChatText = hideRoomChatText ?: user.hideRoomChatText,
                notificationsEnabled = notificationsEnabled ?: user.notificationsEnabled,
                soundEffectsEnabled = soundEffectsEnabled ?: user.soundEffectsEnabled,
                language = language ?: user.language,
            ),
        )
    }

    suspend fun recordMicDurationTick(userId: String, seconds: Long) {
        val user = dao.getProfile(userId) ?: return
        val now = System.currentTimeMillis()
        val dayStart = SadaCatalog.startOfDayMillis(now)
        val existing = dao.getMicSessionLog(userId, dayStart)
        val nextSec = (existing?.seconds ?: 0L) + seconds
        dao.upsertMicSessionLog(MicSessionLogEntity("${userId}_$dayStart", userId, user.agencyId, dayStart, nextSec, now))
        val agId = user.agencyId
        if (agId != null) {
            val member = dao.getAgencyMemberByUser(userId)
            if (member != null) {
                val totalSec = member.micSecondsTotal + seconds
                dao.upsertAgencyMember(member.copy(micSecondsTotal = totalSec, micHours = totalSec / 3600f))
            }
        }
    }
}
