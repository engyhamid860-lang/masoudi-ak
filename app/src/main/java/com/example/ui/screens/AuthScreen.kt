package com.example.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.R
import com.example.data.local.SadaCatalog
import com.example.ui.SadaViewModel
import com.example.ui.components.AnimatedFireworkBurstIcon
import com.example.ui.components.AnimatedGifBackground
import com.example.ui.components.AvatarWithFrame
import com.example.ui.components.GoogleGLogoIcon
import com.example.ui.theme.*

@Composable
fun AuthScreen(viewModel: SadaViewModel) {
    val context = LocalContext.current
    var acceptedTerms by remember { mutableStateOf(true) }
    var activeModal by remember { mutableStateOf<String?>(null) } // "signup", "login", "google", "phone", "terms"

    var displayName by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var gender by remember { mutableStateOf("M") }
    var country by remember { mutableStateOf("السعودية") }
    var pickedAvatarUri by remember { mutableStateOf<String?>(null) }

    var loginIdentifier by remember { mutableStateOf("") }
    var loginPassword by remember { mutableStateOf("") }

    var googleName by remember { mutableStateOf("") }
    var googleEmail by remember { mutableStateOf("") }

    var phoneName by remember { mutableStateOf("") }
    var phoneInput by remember { mutableStateOf("") }

    val imagePicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
        if (uri != null) {
            viewModel.encodePickedImageToDataUrl(context, uri) { dataUrl ->
                pickedAvatarUri = dataUrl
            }
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        AnimatedGifBackground(
            rawResId = R.raw.bg_auth_animated,
            scrimAlpha = 0.42f,
        )

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 28.dp, vertical = 32.dp),
        ) {
            Spacer(Modifier.height(24.dp))

            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.Center,
                ) {
                    Text(
                        text = "Masoudi",
                        color = Color.White,
                        fontSize = 46.sp,
                        fontWeight = FontWeight.Black,
                        fontStyle = FontStyle.Italic,
                    )
                    Spacer(Modifier.width(8.dp))
                    AnimatedFireworkBurstIcon(size = 34.dp)
                }
                Spacer(Modifier.height(8.dp))
                Text(
                    text = "غرف صوتية فاخرة وتواصل لا ينتهي",
                    color = Color.White.copy(alpha = 0.88f),
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold,
                )
            }

            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Button(
                    onClick = {
                        if (!acceptedTerms) viewModel.showSnackbar("يرجى الموافقة على شروط الاستخدام أولاً")
                        else activeModal = "signup"
                    },
                    shape = RoundedCornerShape(999.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary, contentColor = Color.White),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp),
                ) {
                    Text("إنشاء حساب", fontSize = 16.sp, fontWeight = FontWeight.ExtraBold)
                }

                OutlinedButton(
                    onClick = {
                        if (!acceptedTerms) viewModel.showSnackbar("يرجى الموافقة على شروط الاستخدام أولاً")
                        else activeModal = "login"
                    },
                    shape = RoundedCornerShape(999.dp),
                    border = androidx.compose.foundation.BorderStroke(1.5.dp, Color.White.copy(alpha = 0.85f)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = Color.Black.copy(alpha = 0.35f),
                        contentColor = Color.White,
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp),
                ) {
                    Text("تسجيل الدخول", fontSize = 15.sp, fontWeight = FontWeight.Bold)
                }

                Button(
                    onClick = {
                        if (!acceptedTerms) viewModel.showSnackbar("يرجى الموافقة على شروط الاستخدام أولاً")
                        else activeModal = "google"
                    },
                    shape = RoundedCornerShape(999.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = TextPrimary),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp),
                ) {
                    GoogleGLogoIcon(size = 20.dp)
                    Spacer(Modifier.width(10.dp))
                    Text("الدخول عبر Google", fontSize = 14.sp, fontWeight = FontWeight.Bold)
                }

                Spacer(Modifier.height(4.dp))

                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(Color.White)
                        .clickable {
                            if (!acceptedTerms) viewModel.showSnackbar("يرجى الموافقة على شروط الاستخدام أولاً")
                            else activeModal = "phone"
                        },
                ) {
                    Icon(
                        imageVector = Icons.Default.Phone,
                        contentDescription = "تسجيل الدخول بالهاتف",
                        tint = TextPrimary,
                        modifier = Modifier.size(22.dp),
                    )
                }

                Spacer(Modifier.height(6.dp))

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.Center,
                    modifier = Modifier.clickable { acceptedTerms = !acceptedTerms },
                ) {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .size(18.dp)
                            .clip(CircleShape)
                            .background(if (acceptedTerms) GoldPrimary else Color.Transparent)
                            .border(1.5.dp, if (acceptedTerms) GoldPrimary else Color.White, CircleShape),
                    ) {
                        if (acceptedTerms) {
                            Icon(Icons.Default.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(12.dp))
                        }
                    }
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = "أوافق على شروط الاستخدام وسياسة الخصوصية",
                        color = Color.White.copy(alpha = 0.9f),
                        fontSize = 12.sp,
                        modifier = Modifier.clickable { activeModal = "terms" },
                    )
                }
            }
        }
    }

    if (activeModal == "signup") {
        Dialog(onDismissRequest = { activeModal = null }) {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = CreamBackground,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier
                        .verticalScroll(rememberScrollState())
                        .padding(20.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text("إنشاء حساب جديد", fontSize = 18.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                        IconButton(onClick = { activeModal = null }) {
                            Icon(Icons.Default.Close, contentDescription = "إغلاق")
                        }
                    }

                    Box(
                        contentAlignment = Alignment.BottomEnd,
                        modifier = Modifier
                            .align(Alignment.CenterHorizontally)
                            .clickable { imagePicker.launch("image/*") },
                    ) {
                        AvatarWithFrame(
                            name = displayName.ifBlank { "M" },
                            avatarIndex = 0,
                            frameId = null,
                            avatarUri = pickedAvatarUri,
                            size = 76.dp,
                        )
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .size(26.dp)
                                .clip(CircleShape)
                                .background(GoldPrimary)
                                .border(1.5.dp, Color.White, CircleShape),
                        ) {
                            Icon(Icons.Default.CameraAlt, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                        }
                    }

                    OutlinedTextField(
                        value = displayName,
                        onValueChange = { displayName = it },
                        label = { Text("الاسم المستعار") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = email,
                        onValueChange = { email = it },
                        label = { Text("البريد الإلكتروني (اختياري)") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = phone,
                        onValueChange = { phone = it },
                        label = { Text("رقم الهاتف (اختياري)") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = password,
                        onValueChange = { password = it },
                        label = { Text("كلمة المرور") },
                        singleLine = true,
                        visualTransformation = PasswordVisualTransformation(),
                        modifier = Modifier.fillMaxWidth(),
                    )

                    Text("الجنس", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        FilterChip(
                            selected = gender == "M",
                            onClick = { gender = "M" },
                            label = { Text("♂ ذكر") },
                            modifier = Modifier.weight(1f),
                        )
                        FilterChip(
                            selected = gender == "F",
                            onClick = { gender = "F" },
                            label = { Text("♀ أنثى") },
                            modifier = Modifier.weight(1f),
                        )
                    }

                    Text("الدولة", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = TextSecondary)
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        SadaCatalog.COUNTRIES.take(4).forEach { (cName, flag) ->
                            FilterChip(
                                selected = country == cName,
                                onClick = { country = cName },
                                label = { Text("$flag $cName", fontSize = 11.sp) },
                            )
                        }
                    }

                    Button(
                        onClick = {
                            viewModel.registerWithMasoudiId(
                                displayName = displayName,
                                email = email,
                                password = password,
                                phone = phone,
                                gender = gender,
                                country = country,
                                avatarUri = pickedAvatarUri,
                            )
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary, contentColor = Color.White),
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                    ) {
                        Text("إنشاء الحساب والدخول", fontWeight = FontWeight.ExtraBold)
                    }
                }
            }
        }
    }

    if (activeModal == "login") {
        Dialog(onDismissRequest = { activeModal = null }) {
            Surface(shape = RoundedCornerShape(24.dp), color = CreamBackground, modifier = Modifier.fillMaxWidth()) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(20.dp)) {
                    Text("تسجيل الدخول", fontSize = 18.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                    OutlinedTextField(
                        value = loginIdentifier,
                        onValueChange = { loginIdentifier = it },
                        label = { Text("ID أو البريد الإلكتروني أو الهاتف") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = loginPassword,
                        onValueChange = { loginPassword = it },
                        label = { Text("كلمة المرور") },
                        singleLine = true,
                        visualTransformation = PasswordVisualTransformation(),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Button(
                        onClick = { viewModel.signInWithMasoudiId(loginIdentifier, loginPassword) },
                        colors = ButtonDefaults.buttonColors(containerColor = ActionBlack, contentColor = Color.White),
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                    ) {
                        Text("دخول", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }

    if (activeModal == "google") {
        Dialog(onDismissRequest = { activeModal = null }) {
            Surface(shape = RoundedCornerShape(24.dp), color = CreamBackground, modifier = Modifier.fillMaxWidth()) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(20.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        GoogleGLogoIcon(22.dp)
                        Spacer(Modifier.width(8.dp))
                        Text("الدخول بحساب Google", fontSize = 17.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                    }
                    OutlinedTextField(
                        value = googleName,
                        onValueChange = { googleName = it },
                        label = { Text("الاسم الكامل") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = googleEmail,
                        onValueChange = { googleEmail = it },
                        label = { Text("بريد Gmail") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Button(
                        onClick = { viewModel.signInWithGoogleEmail(googleEmail, googleName) },
                        colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary, contentColor = Color.White),
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                    ) {
                        Text("متابعة", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }

    if (activeModal == "phone") {
        Dialog(onDismissRequest = { activeModal = null }) {
            Surface(shape = RoundedCornerShape(24.dp), color = CreamBackground, modifier = Modifier.fillMaxWidth()) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.padding(20.dp)) {
                    Text("الدخول برقم الهاتف", fontSize = 17.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                    OutlinedTextField(
                        value = phoneName,
                        onValueChange = { phoneName = it },
                        label = { Text("الاسم المستعار") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )
                    OutlinedTextField(
                        value = phoneInput,
                        onValueChange = { phoneInput = it },
                        label = { Text("رقم الهاتف") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Button(
                        onClick = { viewModel.signInWithPhoneNumber(phoneInput, phoneName) },
                        colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary, contentColor = Color.White),
                        shape = RoundedCornerShape(999.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                    ) {
                        Text("دخول سريع", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }

    if (activeModal == "terms") {
        Dialog(onDismissRequest = { activeModal = null }) {
            Surface(shape = RoundedCornerShape(24.dp), color = CreamBackground, modifier = Modifier.fillMaxWidth()) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.padding(20.dp)) {
                    Text("شروط الاستخدام والخصوصية", fontSize = 16.sp, fontWeight = FontWeight.Black, color = TextPrimary)
                    Text(
                        text = "يلتزم جميع المستخدمين باحترام آداب الغرف الصوتية وعدم نشر محتوى مخالف. جميع البيانات والعملات تُحفظ محلياً بأمان داخل حسابك على Masoudi.",
                        fontSize = 13.sp,
                        color = TextMuted,
                        textAlign = TextAlign.Start,
                    )
                    Button(
                        onClick = {
                            acceptedTerms = true
                            activeModal = null
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = GoldPrimary),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("موافق", color = Color.White, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}
