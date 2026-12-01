package com.example.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface SadaDao {
    // Session
    @Query("SELECT accountId FROM active_session WHERE id = 1 LIMIT 1")
    fun observeActiveAccountId(): Flow<String?>

    @Query("SELECT accountId FROM active_session WHERE id = 1 LIMIT 1")
    suspend fun getActiveAccountId(): String?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun setActiveSession(session: ActiveSessionEntity)

    // Accounts
    @Query("SELECT * FROM registered_accounts ORDER BY createdAt DESC")
    fun observeAccounts(): Flow<List<RegisteredAccountEntity>>

    @Query("SELECT * FROM registered_accounts")
    suspend fun getAllAccounts(): List<RegisteredAccountEntity>

    @Query("SELECT * FROM registered_accounts WHERE id = :id LIMIT 1")
    suspend fun getAccountById(id: String): RegisteredAccountEntity?

    @Query("SELECT * FROM registered_accounts WHERE LOWER(email) = LOWER(:email) LIMIT 1")
    suspend fun getAccountByEmail(email: String): RegisteredAccountEntity?

    @Query("SELECT * FROM registered_accounts WHERE phone = :phone LIMIT 1")
    suspend fun getAccountByPhone(phone: String): RegisteredAccountEntity?

    @Query("SELECT * FROM registered_accounts WHERE userCode = :code LIMIT 1")
    suspend fun getAccountByCode(code: String): RegisteredAccountEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAccount(account: RegisteredAccountEntity)

    // Profiles
    @Query("SELECT * FROM user_profiles")
    fun observeAllProfiles(): Flow<List<UserProfileEntity>>

    @Query("SELECT * FROM user_profiles")
    suspend fun getAllProfiles(): List<UserProfileEntity>

    @Query("SELECT * FROM user_profiles WHERE id = :id LIMIT 1")
    fun observeProfile(id: String): Flow<UserProfileEntity?>

    @Query("SELECT * FROM user_profiles WHERE id = :id LIMIT 1")
    suspend fun getProfile(id: String): UserProfileEntity?

    @Query("SELECT * FROM user_profiles WHERE userCode = :code LIMIT 1")
    suspend fun getProfileByCode(code: String): UserProfileEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertProfile(profile: UserProfileEntity)

    // Rooms
    @Query("SELECT * FROM voice_rooms ORDER BY createdAt DESC")
    fun observeRooms(): Flow<List<VoiceRoomEntity>>

    @Query("SELECT * FROM voice_rooms")
    suspend fun getAllRooms(): List<VoiceRoomEntity>

    @Query("SELECT * FROM voice_rooms WHERE id = :roomId LIMIT 1")
    suspend fun getRoom(roomId: String): VoiceRoomEntity?

    @Query("SELECT * FROM voice_rooms WHERE ownerId = :ownerId LIMIT 1")
    suspend fun getRoomByOwner(ownerId: String): VoiceRoomEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertRoom(room: VoiceRoomEntity)

    @Query("DELETE FROM voice_rooms WHERE id = :roomId")
    suspend fun deleteRoom(roomId: String)

    // Mic seats
    @Query("SELECT * FROM mic_seats WHERE roomId = :roomId ORDER BY seatIndex ASC")
    fun observeMicSeats(roomId: String): Flow<List<MicSeatEntity>>

    @Query("SELECT * FROM mic_seats WHERE roomId = :roomId ORDER BY seatIndex ASC")
    suspend fun getMicSeats(roomId: String): List<MicSeatEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertMicSeat(seat: MicSeatEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertMicSeats(seats: List<MicSeatEntity>)

    @Query("DELETE FROM mic_seats WHERE roomId = :roomId")
    suspend fun deleteSeatsForRoom(roomId: String)

    @Query("DELETE FROM mic_seats WHERE roomId = :roomId AND seatIndex >= :fromIndex")
    suspend fun deleteSeatsFromIndex(roomId: String, fromIndex: Int)

    @Query(
        "UPDATE mic_seats SET occupantId = NULL, occupantCode = NULL, occupantName = NULL, " +
            "avatarIndex = 0, avatarUri = NULL, frameId = NULL, vipLevel = 0, isHost = 0, " +
            "isMuted = 0, isLocalUser = 0 WHERE isLocalUser = 1",
    )
    suspend fun clearAllLocalMicSeats()

    @Query(
        "UPDATE mic_seats SET occupantId = NULL, occupantCode = NULL, occupantName = NULL, " +
            "avatarIndex = 0, avatarUri = NULL, frameId = NULL, vipLevel = 0, isHost = 0, " +
            "isMuted = 0, isLocalUser = 0 WHERE occupantId = :userId AND roomId = :roomId",
    )
    suspend fun vacateUserSeatInRoom(roomId: String, userId: String)

    // Room Messages
    @Query("SELECT * FROM room_messages WHERE roomId = :roomId ORDER BY timestamp ASC")
    fun observeMessages(roomId: String): Flow<List<RoomMessageEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMessage(msg: RoomMessageEntity)

    @Query("DELETE FROM room_messages WHERE roomId = :roomId")
    suspend fun clearMessagesForRoom(roomId: String)

    // Store
    @Query("SELECT * FROM store_items")
    fun observeStoreItems(): Flow<List<StoreItemEntity>>

    @Query("SELECT * FROM store_items")
    suspend fun getStoreItems(): List<StoreItemEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertStoreItems(items: List<StoreItemEntity>)

    @Query("SELECT * FROM owned_store_items WHERE ownerId = :ownerId")
    fun observeOwnedItems(ownerId: String): Flow<List<OwnedStoreItemEntity>>

    @Query("SELECT * FROM owned_store_items WHERE ownerId = :ownerId")
    suspend fun getOwnedItems(ownerId: String): List<OwnedStoreItemEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertOwnedItem(item: OwnedStoreItemEntity)

    // Transactions
    @Query("SELECT * FROM wallet_transactions WHERE ownerId = :ownerId ORDER BY timestamp DESC")
    fun observeTransactions(ownerId: String): Flow<List<WalletTransactionEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTransaction(tx: WalletTransactionEntity)

    // Agencies
    @Query("SELECT * FROM agencies")
    fun observeAgencies(): Flow<List<AgencyEntity>>

    @Query("SELECT * FROM agencies")
    suspend fun getAllAgencies(): List<AgencyEntity>

    @Query("SELECT * FROM agencies WHERE id = :id LIMIT 1")
    suspend fun getAgency(id: String): AgencyEntity?

    @Query("SELECT * FROM agencies WHERE code = :code LIMIT 1")
    suspend fun getAgencyByCode(code: String): AgencyEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAgency(agency: AgencyEntity)

    @Query("SELECT * FROM agency_members")
    fun observeAllAgencyMembers(): Flow<List<AgencyMemberEntity>>

    @Query("SELECT * FROM agency_members WHERE agencyId = :agencyId")
    suspend fun getAgencyMembers(agencyId: String): List<AgencyMemberEntity>

    @Query("SELECT * FROM agency_members WHERE userId = :userId LIMIT 1")
    suspend fun getAgencyMemberByUser(userId: String): AgencyMemberEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAgencyMember(member: AgencyMemberEntity)

    @Query("DELETE FROM agency_members WHERE userId = :userId AND agencyId = :agencyId")
    suspend fun removeAgencyMember(agencyId: String, userId: String)

    // Relations
    @Query("SELECT * FROM user_relations WHERE ownerId = :ownerId ORDER BY updatedAt DESC")
    fun observeRelations(ownerId: String): Flow<List<UserRelationEntity>>

    @Query("SELECT * FROM user_relations WHERE ownerId = :ownerId AND targetId = :targetId LIMIT 1")
    suspend fun getRelation(ownerId: String, targetId: String): UserRelationEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertRelation(relation: UserRelationEntity)

    // Room Bans & Reports
    @Query("SELECT * FROM room_bans WHERE roomId = :roomId ORDER BY bannedAt DESC")
    fun observeRoomBans(roomId: String): Flow<List<RoomBanEntity>>

    @Query("SELECT * FROM room_bans WHERE roomId = :roomId AND userId = :userId LIMIT 1")
    suspend fun getRoomBan(roomId: String, userId: String): RoomBanEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRoomBan(ban: RoomBanEntity)

    @Query("DELETE FROM room_bans WHERE roomId = :roomId AND userId = :userId")
    suspend fun deleteRoomBan(roomId: String, userId: String)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRoomReport(report: RoomReportEntity)

    // Direct Messages
    @Query("SELECT * FROM direct_messages WHERE ownerId = :ownerId OR peerId = :ownerId ORDER BY timestamp ASC")
    fun observeDirectMessages(ownerId: String): Flow<List<DirectMessageEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertDirectMessage(msg: DirectMessageEntity)

    // Gift Logs
    @Query("SELECT * FROM gift_logs ORDER BY timestamp DESC")
    fun observeGiftLogs(): Flow<List<GiftLogEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertGiftLog(log: GiftLogEntity)

    // Followed Rooms
    @Query("SELECT * FROM followed_rooms WHERE userId = :userId")
    fun observeFollowedRooms(userId: String): Flow<List<FollowRoomEntity>>

    @Query("SELECT * FROM followed_rooms WHERE userId = :userId AND roomId = :roomId LIMIT 1")
    suspend fun getFollowedRoom(userId: String, roomId: String): FollowRoomEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertFollowRoom(follow: FollowRoomEntity)

    @Query("DELETE FROM followed_rooms WHERE userId = :userId AND roomId = :roomId")
    suspend fun deleteFollowRoom(userId: String, roomId: String)

    // Room Presences
    @Query("SELECT * FROM room_presences WHERE roomId = :roomId")
    fun observeRoomPresences(roomId: String): Flow<List<RoomPresenceEntity>>

    @Query("SELECT * FROM room_presences WHERE roomId = :roomId")
    suspend fun getRoomPresences(roomId: String): List<RoomPresenceEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertRoomPresence(presence: RoomPresenceEntity)

    @Query("DELETE FROM room_presences WHERE userId = :userId")
    suspend fun deletePresenceForUser(userId: String)

    @Query("DELETE FROM room_presences")
    suspend fun clearAllRoomPresences()

    // Mic Invites
    @Query("SELECT * FROM mic_invites WHERE toUserId = :userId ORDER BY createdAt DESC")
    fun observeMicInvitesForUser(userId: String): Flow<List<MicInviteEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMicInvite(invite: MicInviteEntity)

    @Query("DELETE FROM mic_invites WHERE id = :inviteId")
    suspend fun deleteMicInvite(inviteId: String)

    // Room User Charisma (24h window)
    @Query("SELECT * FROM room_user_charisma WHERE roomId = :roomId")
    fun observeRoomCharisma(roomId: String): Flow<List<RoomUserCharismaEntity>>

    @Query("SELECT * FROM room_user_charisma WHERE roomId = :roomId AND userId = :userId LIMIT 1")
    suspend fun getRoomCharismaForUser(roomId: String, userId: String): RoomUserCharismaEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertRoomCharisma(entry: RoomUserCharismaEntity)

    @Query("DELETE FROM room_user_charisma WHERE expiresAt <= :nowMs")
    suspend fun deleteExpiredRoomCharisma(nowMs: Long)

    @Query("DELETE FROM room_user_charisma WHERE roomId = :roomId AND userId = :userId")
    suspend fun clearRoomCharismaForUser(roomId: String, userId: String)

    // Families
    @Query("SELECT * FROM families ORDER BY familyXp DESC")
    fun observeFamilies(): Flow<List<FamilyEntity>>

    @Query("SELECT * FROM families WHERE id = :id LIMIT 1")
    suspend fun getFamily(id: String): FamilyEntity?

    @Query("SELECT * FROM families WHERE code = :code LIMIT 1")
    suspend fun getFamilyByCode(code: String): FamilyEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertFamily(family: FamilyEntity)

    @Query("SELECT * FROM family_members")
    fun observeAllFamilyMembers(): Flow<List<FamilyMemberEntity>>

    @Query("SELECT * FROM family_members WHERE familyId = :familyId ORDER BY contributionXp DESC")
    suspend fun getFamilyMembers(familyId: String): List<FamilyMemberEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertFamilyMember(member: FamilyMemberEntity)

    @Query("DELETE FROM family_members WHERE familyId = :familyId AND userId = :userId")
    suspend fun deleteFamilyMember(familyId: String, userId: String)

    // CP Requests
    @Query("SELECT * FROM cp_requests WHERE toUserId = :userId OR fromUserId = :userId ORDER BY createdAt DESC")
    fun observeCpRequests(userId: String): Flow<List<CpRequestEntity>>

    @Query("SELECT * FROM cp_requests WHERE id = :id LIMIT 1")
    suspend fun getCpRequest(id: String): CpRequestEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertCpRequest(req: CpRequestEntity)

    @Query("DELETE FROM cp_requests WHERE id = :id")
    suspend fun deleteCpRequest(id: String)

    // Mic Session Logs
    @Query("SELECT * FROM mic_session_logs WHERE userId = :userId ORDER BY dayStartMs DESC")
    fun observeMicSessionLogs(userId: String): Flow<List<MicSessionLogEntity>>

    @Query("SELECT * FROM mic_session_logs WHERE userId = :userId AND dayStartMs = :dayStartMs LIMIT 1")
    suspend fun getMicSessionLog(userId: String, dayStartMs: Long): MicSessionLogEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertMicSessionLog(log: MicSessionLogEntity)
}
