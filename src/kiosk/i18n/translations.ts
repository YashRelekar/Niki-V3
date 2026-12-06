import { LanguageCode } from '../types/kiosk';

export interface KioskTranslations {
  brandName: string;
  stepProgress: (step: number, total: number) => string;
  cameraOffBadge: string;
  cameraOnBadge: string;
  lowerHeightLabel: string;
  reduceMotionLabel: string;
  voiceLabel: string;
  inactivityWarningTitle: string;
  inactivityWarningCountdown: (sec: number) => string;
  inactivityKeepGoing: string;
  inactivityResetNow: string;

  // Screen 1: Idle / Walk-up
  idleSleepBubble: string;
  idleSleepHint: string;
  idleHeadline: string;
  idleNoAccount: string;
  idleStartWalkUp: string;
  idleHaveBooking: string;

  // Screen 1B: Booking
  bookingTitle: string;
  bookingQrTitle: string;
  bookingSimulateQr: string;
  bookingCodePlaceholder: string;
  bookingQuickDemo: string;
  bookingConfirm: string;
  bookingBackToWalkUp: string;
  bookingErrorEmpty: string;

  // Screen 2: Consent & Privacy
  consentWelcomeBooking: (code: string) => string;
  consentTitle: string;
  consentPoint1Title: string;
  consentPoint2Title: string;
  consentPoint3Title: string;
  consentAgreeStart: string;
  consentNoThanks: string;

  // Screen 3: Invitation / Get Ready
  inviteTitle: string;
  inviteSubtitle: string;
  inviteFrameHint: string;
  inviteStartCountdown: string;
  inviteVoiceSpeak: string;
  inviteSmileSpeak: string;
  inviteCancel: string;
  inviteDemoToggle: string;
  inviteLiveToggle: string;

  // Screen 4: Capture
  captureTitle: string;
  captureRemaining: (count: number) => string;
  captureAllDone: string;
  captureRetakeLast: string;
  captureTakePhoto: string;
  captureAutoNext: string;
  captureNextChoose: string;
  capturePhotoLabel: (num: number) => string;

  // Screen 5: Photo Selection
  selectionTitle: string;
  selectionRecommended: string;
  selectionSelected: string;
  selectionRetake: string;
  selectionPrintThis: string;

  // Screen 6: Printing
  printingTitle: string;
  printingEstimate: (seconds: number) => string;
  printingSlotHint: string;
  printingReadyTitle: string;
  printingArrowCue: string;
  printingGotPhoto: string;
  printingStuckHelp: string;
  printingDemoSkip: string;

  // Screen 7: Finish
  finishTitle: string;
  finishCancelledTitle: string;
  finishDeletedTitle: string;
  finishFeedbackTitle: string;
  finishResetting: (seconds: number) => string;
  finishDoneBtn: string;

  // Error states
  errorAskStaff: string;
  errorBackHome: string;
  errorJamTitle: string;
  errorPaperTitle: string;
  errorCameraTitle: string;

  // Staff mode
  staffTitle: string;
  staffPinPrompt: string;
  staffUnlock: string;
  staffCancel: string;
  staffWrongPin: string;
  staffPaperRemaining: string;
  staffRefillPaper: string;
  staffClearJam: string;
  staffResetCamera: string;
  staffExit: string;
}

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  'zh-TW': '繁體中文',
  'zh-CN': '简体中文',
  ja: '日本語',
};

export const TRANSLATIONS: Record<LanguageCode, KioskTranslations> = {
  en: {
    brandName: 'Niki Jr',
    stepProgress: (step, total) => `Step ${step} of ${total}`,
    cameraOffBadge: 'Camera Off',
    cameraOnBadge: 'Camera On',
    lowerHeightLabel: 'Lower-Height Layout',
    reduceMotionLabel: 'Reduce Motion',
    voiceLabel: 'Voice Countdown',
    inactivityWarningTitle: 'Still there?',
    inactivityWarningCountdown: (sec) => `Resetting in ${sec}s`,
    inactivityKeepGoing: "I'm here",
    inactivityResetNow: 'Exit',

    idleSleepBubble: '(◡‿◡) zzZ',
    idleSleepHint: 'Tap anywhere to start',
    idleHeadline: 'Capture your trip in 30 seconds',
    idleNoAccount: 'Free Polaroid · No app needed',
    idleStartWalkUp: 'Start',
    idleHaveBooking: 'I have a booking',

    bookingTitle: 'Cathay Booking',
    bookingQrTitle: 'Scan app QR',
    bookingSimulateQr: 'Simulate QR',
    bookingCodePlaceholder: 'Code (e.g. CX2026)',
    bookingQuickDemo: 'Use CX2026',
    bookingConfirm: 'Continue',
    bookingBackToWalkUp: 'Walk-up',
    bookingErrorEmpty: 'Enter a code or scan QR.',

    consentWelcomeBooking: (code) => `Booking ${code}`,
    consentTitle: 'Before we start',
    consentPoint1Title: 'Camera is OFF until Start',
    consentPoint2Title: 'Used only for your print',
    consentPoint3Title: 'Deleted right after printing',
    consentAgreeStart: 'Agree & Start',
    consentNoThanks: 'No thanks',

    inviteTitle: 'Step inside the frame',
    inviteSubtitle: '3-2-1 countdown starts after you tap.',
    inviteFrameHint: 'Group guide',
    inviteStartCountdown: 'Start 3-2-1',
    inviteVoiceSpeak: 'Look at Niki! Three, two, one',
    inviteSmileSpeak: 'Smile!',
    inviteCancel: 'Cancel',
    inviteDemoToggle: 'Demo',
    inviteLiveToggle: 'Webcam',

    captureTitle: 'Smile!',
    captureRemaining: (count) =>
      count === 1 ? '1 photo remaining' : `${count} photos remaining`,
    captureAllDone: '3 photos ready',
    captureRetakeLast: 'Retake',
    captureTakePhoto: 'Take Photo',
    captureAutoNext: 'Next',
    captureNextChoose: 'Choose Photo',
    capturePhotoLabel: (num) => `#${num}`,

    selectionTitle: 'Tap a photo to print',
    selectionRecommended: 'Recommended',
    selectionSelected: 'Selected',
    selectionRetake: 'Retake',
    selectionPrintThis: 'Print this one',

    printingTitle: 'Printing Polaroid…',
    printingEstimate: (sec) => (sec > 0 ? `About ${sec}s` : 'Ready…'),
    printingSlotHint: 'Output slot below',
    printingReadyTitle: 'Take your photo!',
    printingArrowCue: 'Collect below',
    printingGotPhoto: 'Got my photo',
    printingStuckHelp: 'Stuck?',
    printingDemoSkip: 'Fast-forward',

    finishTitle: 'Have a wonderful journey!',
    finishCancelledTitle: 'See you next flight!',
    finishDeletedTitle: 'All photos deleted',
    finishFeedbackTitle: 'Optional feedback',
    finishResetting: (sec) => `Resetting in ${sec}s`,
    finishDoneBtn: 'Done',

    errorAskStaff: 'Please ask airport staff',
    errorBackHome: 'Home',
    errorJamTitle: 'Paper got stuck',
    errorPaperTitle: 'Out of Polaroid paper',
    errorCameraTitle: 'Camera needs a check',

    staffTitle: 'Staff Maintenance',
    staffPinPrompt: 'Staff PIN (Demo: 2026)',
    staffUnlock: 'Unlock',
    staffCancel: 'Close',
    staffWrongPin: 'Wrong PIN. Try 2026.',
    staffPaperRemaining: 'Paper Pack',
    staffRefillPaper: 'Refill (50)',
    staffClearJam: 'Clear Jam',
    staffResetCamera: 'Reset Camera',
    staffExit: 'Back to Kiosk',
  },

  'zh-TW': {
    brandName: 'Niki Jr',
    stepProgress: (step, total) => `第 ${step} / ${total} 步`,
    cameraOffBadge: '相機關閉',
    cameraOnBadge: '相機開啟',
    lowerHeightLabel: '低視角無障礙',
    reduceMotionLabel: '減少動態效果',
    voiceLabel: '語音倒數',
    inactivityWarningTitle: '您還在嗎？',
    inactivityWarningCountdown: (sec) => `${sec} 秒後返回首頁`,
    inactivityKeepGoing: '繼續使用',
    inactivityResetNow: '結束',

    idleSleepBubble: '(◡‿◡) zzZ',
    idleSleepHint: '輕觸螢幕任何位置開始',
    idleHeadline: '30 秒拍下旅程回憶',
    idleNoAccount: '免費拍立得 · 免下載 App',
    idleStartWalkUp: '開始拍照',
    idleHaveBooking: '我有預約碼',

    bookingTitle: '國泰航空預約',
    bookingQrTitle: '掃描 App 二維碼',
    bookingSimulateQr: '模擬掃描',
    bookingCodePlaceholder: '輸入預約碼 (例 CX2026)',
    bookingQuickDemo: '帶入 CX2026',
    bookingConfirm: '繼續',
    bookingBackToWalkUp: '直接開始',
    bookingErrorEmpty: '請輸入預約碼或掃描。',

    consentWelcomeBooking: (code) => `預約 ${code}`,
    consentTitle: '拍攝前確認',
    consentPoint1Title: '點擊開始前相機維持關閉',
    consentPoint2Title: '相片僅供本次列印',
    consentPoint3Title: '列印完成後立即刪除',
    consentAgreeStart: '同意並開始',
    consentNoThanks: '不用了',

    inviteTitle: '請站進畫面框內',
    inviteSubtitle: '點擊後將倒數 3-2-1 拍攝。',
    inviteFrameHint: '合照引導框',
    inviteStartCountdown: '開始 3-2-1',
    inviteVoiceSpeak: '請看著 Niki！三、二、一',
    inviteSmileSpeak: '笑一個！',
    inviteCancel: '取消',
    inviteDemoToggle: '示範',
    inviteLiveToggle: '鏡頭',

    captureTitle: '微笑拍照！',
    captureRemaining: (count) => `還可拍 ${count} 張`,
    captureAllDone: '3 張已拍好',
    captureRetakeLast: '重拍',
    captureTakePhoto: '立即拍照',
    captureAutoNext: '下一步',
    captureNextChoose: '挑選相片',
    capturePhotoLabel: (num) => `#${num}`,

    selectionTitle: '點選一張相片列印',
    selectionRecommended: '推薦',
    selectionSelected: '已選',
    selectionRetake: '重拍',
    selectionPrintThis: '列印這張',

    printingTitle: '正在列印…',
    printingEstimate: (sec) => (sec > 0 ? `約 ${sec} 秒` : '即將完成…'),
    printingSlotHint: '下方出片口',
    printingReadyTitle: '請取走您的相片！',
    printingArrowCue: '請於下方取照',
    printingGotPhoto: '已取走相片',
    printingStuckHelp: '卡紙了？',
    printingDemoSkip: '快轉',

    finishTitle: '祝您旅途愉快！',
    finishCancelledTitle: '下次航程見！',
    finishDeletedTitle: '相片已全部刪除',
    finishFeedbackTitle: '意見回饋（選填）',
    finishResetting: (sec) => `${sec} 秒後自動重置`,
    finishDoneBtn: '完成',

    errorAskStaff: '請洽詢現場機場工作人員',
    errorBackHome: '回首頁',
    errorJamTitle: '相紙卡住了',
    errorPaperTitle: '相紙已用完',
    errorCameraTitle: '相機需要檢查',

    staffTitle: '工作人員維護',
    staffPinPrompt: '管理密碼（示範：2026）',
    staffUnlock: '解鎖',
    staffCancel: '關閉',
    staffWrongPin: '密碼錯誤，請試 2026。',
    staffPaperRemaining: '剩餘相紙',
    staffRefillPaper: '補紙 (50)',
    staffClearJam: '排除卡紙',
    staffResetCamera: '重設相機',
    staffExit: '返回首頁',
  },

  'zh-CN': {
    brandName: 'Niki Jr',
    stepProgress: (step, total) => `第 ${step} / ${total} 步`,
    cameraOffBadge: '相机关闭',
    cameraOnBadge: '相机开启',
    lowerHeightLabel: '低视角无障碍',
    reduceMotionLabel: '减少动画效果',
    voiceLabel: '语音倒数',
    inactivityWarningTitle: '您还在吗？',
    inactivityWarningCountdown: (sec) => `${sec} 秒后返回首页`,
    inactivityKeepGoing: '继续使用',
    inactivityResetNow: '结束',

    idleSleepBubble: '(◡‿◡) zzZ',
    idleSleepHint: '轻触屏幕任意位置开始',
    idleHeadline: '30 秒拍下旅程瞬间',
    idleNoAccount: '免费拍立得 · 无需下载 App',
    idleStartWalkUp: '开始拍照',
    idleHaveBooking: '我有预约码',

    bookingTitle: '国泰航空预约',
    bookingQrTitle: '扫描 App 二维码',
    bookingSimulateQr: '模拟扫描',
    bookingCodePlaceholder: '输入预约码 (如 CX2026)',
    bookingQuickDemo: '使用 CX2026',
    bookingConfirm: '继续',
    bookingBackToWalkUp: '直接开始',
    bookingErrorEmpty: '请输入预约码或扫描。',

    consentWelcomeBooking: (code) => `预约 ${code}`,
    consentTitle: '拍摄前确认',
    consentPoint1Title: '点击开始前相机保持关闭',
    consentPoint2Title: '照片仅用于本次打印',
    consentPoint3Title: '打印完成后立即删除',
    consentAgreeStart: '同意并开始',
    consentNoThanks: '不用了',

    inviteTitle: '请站进画面框内',
    inviteSubtitle: '点击后将倒计时 3-2-1 拍照。',
    inviteFrameHint: '合影引导框',
    inviteStartCountdown: '开始 3-2-1',
    inviteVoiceSpeak: '请看着 Niki！三、二、一',
    inviteSmileSpeak: '笑一个！',
    inviteCancel: '取消',
    inviteDemoToggle: '演示',
    inviteLiveToggle: '镜头',

    captureTitle: '微笑拍照！',
    captureRemaining: (count) => `还可拍 ${count} 张`,
    captureAllDone: '3 张已拍好',
    captureRetakeLast: '重拍',
    captureTakePhoto: '立即拍照',
    captureAutoNext: '下一步',
    captureNextChoose: '选择照片',
    capturePhotoLabel: (num) => `#${num}`,

    selectionTitle: '点选一张照片打印',
    selectionRecommended: '推荐',
    selectionSelected: '已选',
    selectionRetake: '重拍',
    selectionPrintThis: '打印这张',

    printingTitle: '正在打印…',
    printingEstimate: (sec) => (sec > 0 ? `约 ${sec} 秒` : '即将完成…'),
    printingSlotHint: '下方出片口',
    printingReadyTitle: '请取走您的照片！',
    printingArrowCue: '请在下方取照',
    printingGotPhoto: '已取走照片',
    printingStuckHelp: '卡纸了？',
    printingDemoSkip: '快进',

    finishTitle: '祝您旅途愉快！',
    finishCancelledTitle: '下次航程见！',
    finishDeletedTitle: '照片已全部删除',
    finishFeedbackTitle: '意见反馈（可选）',
    finishResetting: (sec) => `${sec} 秒后自动重置`,
    finishDoneBtn: '完成',

    errorAskStaff: '请联系现场机场工作人员',
    errorBackHome: '回首页',
    errorJamTitle: '相纸卡住了',
    errorPaperTitle: '相纸已用完',
    errorCameraTitle: '相机需要检查',

    staffTitle: '工作人员维护',
    staffPinPrompt: '管理密码（演示：2026）',
    staffUnlock: '解锁',
    staffCancel: '关闭',
    staffWrongPin: '密码错误，请试 2026。',
    staffPaperRemaining: '剩余相纸',
    staffRefillPaper: '补纸 (50)',
    staffClearJam: '清除卡纸',
    staffResetCamera: '重置相机',
    staffExit: '返回首页',
  },

  ja: {
    brandName: 'Niki Jr',
    stepProgress: (step, total) => `ステップ ${step} / ${total}`,
    cameraOffBadge: 'カメラOFF',
    cameraOnBadge: 'カメラON',
    lowerHeightLabel: 'ローポジション',
    reduceMotionLabel: '動きを減らす',
    voiceLabel: '音声ガイド',
    inactivityWarningTitle: '操作を続けますか？',
    inactivityWarningCountdown: (sec) => `あと ${sec} 秒で終了します`,
    inactivityKeepGoing: '続ける',
    inactivityResetNow: '終了',

    idleSleepBubble: '(◡‿◡) zzZ',
    idleSleepHint: 'タップしてスタート',
    idleHeadline: '30秒で旅の思い出をプリント',
    idleNoAccount: '無料プリント · アプリ不要',
    idleStartWalkUp: 'スタート',
    idleHaveBooking: '予約コードあり',

    bookingTitle: 'キャセイ予約確認',
    bookingQrTitle: 'QRコードをかざす',
    bookingSimulateQr: 'QRテスト',
    bookingCodePlaceholder: '予約コード (例 CX2026)',
    bookingQuickDemo: 'CX2026 入力',
    bookingConfirm: '次へ',
    bookingBackToWalkUp: '予約なしで開始',
    bookingErrorEmpty: 'コードを入力またはスキャンしてください。',

    consentWelcomeBooking: (code) => `予約 ${code}`,
    consentTitle: '撮影前の確認',
    consentPoint1Title: '開始までカメラはOFFです',
    consentPoint2Title: 'プリントのみに使用します',
    consentPoint3Title: '印刷後すぐに完全削除',
    consentAgreeStart: '同意して始める',
    consentNoThanks: '利用しない',

    inviteTitle: '枠の中にお立ちください',
    inviteSubtitle: 'タップすると 3-2-1 で撮影します。',
    inviteFrameHint: 'ガイド枠',
    inviteStartCountdown: '3-2-1 スタート',
    inviteVoiceSpeak: 'ニキを見て！さん、に、いち',
    inviteSmileSpeak: 'スマイル！',
    inviteCancel: 'やめる',
    inviteDemoToggle: 'デモ',
    inviteLiveToggle: 'カメラ',

    captureTitle: 'スマイル！',
    captureRemaining: (count) => `あと ${count} 枚`,
    captureAllDone: '3枚完了',
    captureRetakeLast: '撮り直す',
    captureTakePhoto: 'シャッター',
    captureAutoNext: '次へ',
    captureNextChoose: '写真を選ぶ',
    capturePhotoLabel: (num) => `#${num}`,

    selectionTitle: 'プリントする写真をタップ',
    selectionRecommended: 'おすすめ',
    selectionSelected: '選択中',
    selectionRetake: '撮り直す',
    selectionPrintThis: 'これをプリント',

    printingTitle: 'プリント中…',
    printingEstimate: (sec) => (sec > 0 ? `あと約 ${sec} 秒` : 'まもなく…'),
    printingSlotHint: '下の取り出し口',
    printingReadyTitle: '写真をお取りください！',
    printingArrowCue: '下からお取りください',
    printingGotPhoto: '受け取りました',
    printingStuckHelp: '紙詰まり？',
    printingDemoSkip: '早送り',

    finishTitle: '素敵な空の旅を！',
    finishCancelledTitle: 'またのご搭乗を！',
    finishDeletedTitle: '写真をすべて削除しました',
    finishFeedbackTitle: 'アンケート（任意）',
    finishResetting: (sec) => `${sec}秒後に戻ります`,
    finishDoneBtn: '完了',

    errorAskStaff: 'お近くの空港スタッフまで',
    errorBackHome: 'ホーム',
    errorJamTitle: '用紙が詰まりました',
    errorPaperTitle: 'フィルム切れです',
    errorCameraTitle: 'カメラの確認が必要です',

    staffTitle: 'スタッフ保守',
    staffPinPrompt: 'PIN (デモ: 2026)',
    staffUnlock: '解除',
    staffCancel: '閉じる',
    staffWrongPin: 'PINが違います (2026)',
    staffPaperRemaining: '残りフィルム',
    staffRefillPaper: '補充 (50)',
    staffClearJam: '紙詰まり解除',
    staffResetCamera: 'カメラ再起動',
    staffExit: '戻る',
  },
};
