// src/data/practice-modules.ts
import { ModulationType, SimConfig } from '../core/types';

export type SimTypeKey = NonNullable<SimConfig['simType']>;

export interface GuidedExperiment {
  id: string;
  title: string;
  goal: string;
  whatToWatch: string;
  config: Partial<SimConfig>;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PracticeModule {
  simType: SimTypeKey;
  titleFa: string;
  reference: string;
  coreIntuition: string;
  elevatorPitch: string;
  experiments: GuidedExperiment[];
  questions: QuizQuestion[];
}

export const PRACTICE_MODULES: Record<SimTypeKey, PracticeModule> = {
  awgn: {
    simType: 'awgn',
    titleFa: 'مدولاسیون خطی در کانال AWGN',
    reference: 'Proakis & Salehi — فصل ۵',
    coreIntuition:
      'در کانال نویز سفید گاوسی (AWGN)، تنها دشمن ما نویز حرارتی است. هرچه نقاط صورت فلکی (Constellation) به هم نزدیک‌تر شوند (مثل رفتن از BPSK به 16-QAM و 64-QAM)، بیت بیشتری در هر نماد می‌فرستیم اما به SNR بالاتری برای جلوگیری از خطا نیاز داریم.',
    elevatorPitch:
      'اگر پرسیدند چرا BER در BPSK و QPSK با هم برابر است: چون QPSK دو کانال BPSK عمود بر هم (I و Q) است؛ انرژی کل نماد دو برابر می‌شود اما دو بیت حمل می‌کند، پس Eb/N0 هر بیت دقیقاً یکسان می‌ماند.',
    experiments: [
      {
        id: 'awgn-bpsk-vs-qpsk',
        title: 'آزمایش ۱: QPSK با کد گری (Gray Coding)',
        goal: 'ببینید چطور منحنی BER شبیه‌سازی‌شده با منحنی تئوری Q(√(2Eb/N0)) منطبق می‌شود و ابر نقاط در ۴ ربع متمرکز است.',
        whatToWatch: 'در SNR=10 dB خطای بیت به حدود 3.9e-6 می‌رسد (سقوط آبشاری بسیار تند).',
        config: {
          simType: 'awgn',
          modulation: ModulationType.QPSK,
          snrMin: 0,
          snrMax: 10,
          snrStep: 1,
          symbolCount: 40000,
        },
      },
      {
        id: 'awgn-16qam',
        title: 'آزمایش ۲: هزینه طیفی 16-QAM در SNR پایین',
        goal: 'مشاهده کنید که برای رسیدن به همان BER، مدولاسیون 16-QAM حدود ۴ dB توان بیشتری از QPSK می‌خواهد.',
        whatToWatch: 'به هم‌تداخل کردن ابر ۱۶ نقطه‌ای در صورت فلکی و جابه‌جایی منحنی BER به سمت راست دقت کنید.',
        config: {
          simType: 'awgn',
          modulation: ModulationType.QAM16,
          snrMin: 0,
          snrMax: 14,
          snrStep: 2,
          symbolCount: 40000,
        },
      },
    ],
    questions: [
      {
        id: 'awgn-q1',
        question: 'در یک مقدار ثابت از Eb/N0 در کانال AWGN، نرخ خطای بیت (BER) در QPSK نسبت به BPSK چگونه است؟',
        options: [
          'دقیقاً برابر است (با فرض کدگذاری گری)',
          'نصف BPSK است',
          'دو برابر بدتر از BPSK است',
          '۳ dB بهتر از BPSK است',
        ],
        correctIndex: 0,
        explanation:
          'QPSK از دو شاخه عمود بر هم (I و Q) تشکیل شده که هر کدام مستقل مثل BPSK عمل می‌کنند؛ بنابراین به ازای Eb/N0 یکسان، BER هر دو برابر Q(√(2Eb/N0)) است ولی QPSK راندمان طیفی دو برابر دارد.',
      },
      {
        id: 'awgn-q2',
        question: 'هدف اصلی از استفاده از کدگذاری گری (Gray Coding) در چیدمان نقاط 16-QAM و 64-QAM چیست؟',
        options: [
          'کاهش توان ارسالی فرستنده',
          'اطمینان از اینکه نمادهای همسایه فقط در ۱ بیت تفاوت داشته باشند',
          'حذف کامل نویز گاوسی در گیرنده',
          'افزایش پهنای باند سیگنال',
        ],
        correctIndex: 1,
        explanation:
          'بیشترین خطا در SNRهای متوسط به بالا، جابه‌جا شدن نماد به نزدیک‌ترین همسایه است. کد گری باعث می‌شود هر خطای نماد (Symbol Error) معمولاً فقط ۱ خطای بیت ایجاد کند.',
      },
      {
        id: 'awgn-q3',
        question: 'وقتی از QPSK به 64-QAM می‌رویم، چه مبادله‌ای (Trade-off) اتفاق می‌افتد؟',
        options: [
          'نرخ بیت بیشتر می‌شود و نیاز به SNR کمتر می‌شود',
          'بهره‌وری طیفی ۳ برابر می‌شود (۶ بیت به جای ۲ بیت) ولی فاصله نقاط کم شده و SNR بالاتری لازم است',
          'پهنای باند ۳ برابر می‌شود',
          'هیچ تغییری در حساسیت به نویز ایجاد نمی‌شود',
        ],
        correctIndex: 1,
        explanation:
          'این مبادله کلاسیک مخابرات است: Spectral Efficiency در برابر Power Efficiency. هرچه M در M-QAM بزرگ‌تر شود، فاصله اقلیدسی بین نقاط کم شده و تحمل نویز پایین می‌آید.',
      },
    ],
  },

  rayleigh: {
    simType: 'rayleigh',
    titleFa: 'کانال محوشدگی ریلی (Rayleigh NLOS)',
    reference: 'Proakis & Salehi — فصل ۱۳',
    coreIntuition:
      'وقتی بین فرستنده و گیرنده دید مستقیم (LOS) نباشد و سیگنال از ساختمان‌ها و موانع مختلف بازتاب شود، دامنه سیگنال گاهی به شدت افت می‌کند (Deep Fade). به همین دلیل شیب منحنی BER دیگر آبشاری نیست بلکه خطی و کند می‌شود (-10 dB به ازای هر دهه).',
    elevatorPitch:
      'اگر پرسیدند چرا در محیط شهری افزایش توان فرستنده به تنهایی جواب نمی‌دهد: چون در Rayleigh Fading برای ۱۰ برابر کمتر کردن BER باید توان را ۱۰ برابر (+10 dB) افزایش دهید! راه‌حل واقعی، دایورسیتی (MIMO) یا کدگذاری کانال است.',
    experiments: [
      {
        id: 'rayleigh-cliff',
        title: 'آزمایش ۱: سقوط عملکرد در محوشدگی ریلی',
        goal: 'تفاوت شدید شیب BER در ریلی را با کانال ایده‌آل AWGN مقایسه کنید.',
        whatToWatch: 'در SNR=10 dB خطای بیت هنوز حدود ۲.۳٪ است (در حالی که در AWGN نزدیک به ۰.۰۰۴٪ بود!).',
        config: {
          simType: 'rayleigh',
          modulation: ModulationType.BPSK,
          snrMin: 0,
          snrMax: 18,
          snrStep: 2,
          symbolCount: 40000,
        },
      },
      {
        id: 'rayleigh-qpsk',
        title: 'آزمایش ۲: پراکندگی شدید صورت فلکی در ریلی',
        goal: 'تاثیر دامنه متغیر کانال و اکولایزر Zero-Forcing را روی نقاط دریافتی ببینید.',
        whatToWatch: 'تقویت نویز (Noise Enhancement) هنگام جبران محوشدگی‌های عمیق باعث پرتاب شدن نقاط به خارج محدوده تصمیم می‌شود.',
        config: {
          simType: 'rayleigh',
          modulation: ModulationType.QPSK,
          snrMin: 0,
          snrMax: 16,
          snrStep: 2,
          symbolCount: 40000,
        },
      },
    ],
    questions: [
      {
        id: 'rayleigh-q1',
        question: 'در SNRهای بالا، نرخ خطای بیت BPSK در کانال Rayleigh Fading با چه رابطه‌ای افت می‌کند؟',
        options: [
          'نمایی شبیه exp(-γ)',
          'معکوس خطی شبیه 1/(4γ) با شیب 10 dB به ازای هر دهه',
          'معکوس مجذور 1/γ²',
          'ثابت می‌ماند و به SNR وابسته نیست',
        ],
        correctIndex: 1,
        explanation:
          'در کانال ریلی تک‌آنتنه (L=1)، افت BER به صورت 1/(4γ) است؛ یعنی برای کم کردن خطا از 10⁻² به 10⁻³ باید ۱۰ dB توان اضافه کنید.',
      },
      {
        id: 'rayleigh-q2',
        question: 'مدل Rayleigh Fading برای توصیف کدام محیط مخابراتی مناسب‌تر است؟',
        options: [
          'لینک ماهواره‌ای با دید مستقیم قوی',
          'محیط شهری شلوغ بدون خط دید مستقیم (NLOS) با بازتاب‌های متعدد',
          'کابل کواکسیال آزمایشگاهی',
          'فیبر نوری تک‌حالته',
        ],
        correctIndex: 1,
        explanation:
          'وقتی مسیر مستقیم وجود نداشته باشد و تعداد زیادی مسیر پراکنده مستقل با هم جمع شوند، طبق قضیه حد مرکزی بخش‌های I و Q گاوسی صفر-میانگین شده و دامنه دارای توزیع ریلی می‌شود.',
      },
      {
        id: 'rayleigh-q3',
        question: 'ضعف اصلی اکولایزر Zero-Forcing (تقسیم بر h) در محوشدگی عمیق چیست؟',
        options: [
          'تاخیر زمانی را دو برابر می‌کند',
          'وقتی |h| خیلی کوچک است، نویز را به شدت تقویت می‌کند (Noise Enhancement)',
          'فقط روی BPSK کار می‌کند',
          'نیازی به تخمین کانال ندارد',
        ],
        correctIndex: 1,
        explanation:
          'در Zero-Forcing خروجی برابر y/h = x + n/h است. وقتی کانال در Deep Fade باشد (|h| ≈ 0)، جمله n/h بسیار بزرگ می‌شود.',
      },
    ],
  },

  rician: {
    simType: 'rician',
    titleFa: 'کانال محوشدگی رایسی (Rician LOS + Scatter)',
    reference: 'Proakis & Salehi — فصل ۱۳',
    coreIntuition:
      'کانال رایسی حالت میانی بین ریلی و AWGN است: یک مسیر دید مستقیم (LOS) قوی در کنار بازتاب‌های چندمسیره وجود دارد. فاکتور K نسبت توان مسیر مستقیم به توان مسیرهای پراکنده است.',
    elevatorPitch:
      'نکته طلایی برای توضیح سریع: K=0 دقیقاً همان کانال Rayleigh است، و هرچه K بزرگ‌تر شود (مثلاً K=10 به بالا)، محوشدگی محو شده و کانال به AWGN ایده‌آل نزدیک می‌شود.',
    experiments: [
      {
        id: 'rician-k1',
        title: 'آزمایش ۱: دید مستقیم ضعیف (K = 1)',
        goal: 'ببینید با وجود K=1 منحنی هنوز شبیه ریلی است و افت عملکرد محسوس است.',
        whatToWatch: 'تفاوت اندک با ریلی در K=1 را ثبت کنید و سپس با آزمایش بعدی مقایسه کنید.',
        config: {
          simType: 'rician',
          modulation: ModulationType.QPSK,
          ricianKFactor: 1,
          snrMin: 0,
          snrMax: 14,
          snrStep: 2,
          symbolCount: 40000,
        },
      },
      {
        id: 'rician-k10',
        title: 'آزمایش ۲: دید مستقیم قوی (K = 10)',
        goal: 'با افزایش K به ۱۰، نزدیک شدن شدید منحنی به آبشار AWGN را مشاهده کنید.',
        whatToWatch: 'ابر نقاط بسیار جمع‌تر می‌شود و خطای بیت در SNR=10 dB به شدت افت می‌کند.',
        config: {
          simType: 'rician',
          modulation: ModulationType.QPSK,
          ricianKFactor: 10,
          snrMin: 0,
          snrMax: 14,
          snrStep: 2,
          symbolCount: 40000,
        },
      },
    ],
    questions: [
      {
        id: 'rician-q1',
        question: 'اگر در کانال رایسی مقدار فاکتور K برابر صفر (K = 0) شود، کانال به چه مدلی تبدیل می‌شود؟',
        options: ['کانال AWGN', 'کانال Rayleigh Fading', 'کانال بدون نویز', 'کانال MIMO'],
        correctIndex: 1,
        explanation: 'K نسبت توان مسیر مستقیم به پراکنده است؛ K=0 یعنی هیچ مسیر دید مستقیمی وجود ندارد که دقیقاً تعریف Rayleigh است.',
      },
      {
        id: 'rician-q2',
        question: 'با میل کردن K به سمت بی‌نهایت (K → ∞)، رفتار BER کانال رایسی به کدام منحنی نزدیک می‌شود؟',
        options: ['منحنی AWGN', 'BER = 0.5 ثابت', 'بدتر از Rayleigh', 'مستقل از مدولاسیون'],
        correctIndex: 0,
        explanation: 'وقتی توان مسیر مستقیم کاملاً غالب باشد، نوسانات تصادفی دامنه ناچیز شده و کانال عملاً یک کانال AWGN با بهره ثابت می‌شود.',
      },
      {
        id: 'rician-q3',
        question: 'کدام سناریوی واقعی معمولاً با کانال Rician مدل‌سازی می‌شود؟',
        options: [
          'ارتباط داخل پارکینگ زیرزمینی بدون آنتن',
          'لینک مایکروویو دکل-به-دکل یا ارتباط پهپاد در فضای باز با دید مستقیم',
          'کانال بدون بازتاب در خلأ کامل',
          'کدگذاری هافمن',
        ],
        correctIndex: 1,
        explanation: 'در لینک‌های دکل-به-دکل، ماهواره‌ای و پهپادی یک مسیر مستقیم قوی همراه با مقداری بازتاب زمین وجود دارد که دقیقاً مدل Rician است.',
      },
    ],
  },

  ofdm: {
    simType: 'ofdm',
    titleFa: 'مدولاسیون چندحاملی OFDM و پیشوند چرخه‌ای',
    reference: 'Proakis & Salehi — فصل ۱۱',
    coreIntuition:
      'در کانال‌های پهن‌باند (مثل Wi-Fi، 4G و 5G)، تاخیر بازتاب‌ها باعث تداخل بین نمادها (ISI) می‌شود. OFDM پهنای باند را به N زیرحامل باریک و متعامد تقسیم می‌کند و با اضافه کردن پیشوند چرخه‌ای (Cyclic Prefix به طول بزرگ‌تر از تاخیر کانال)، یک کانال پیچیده را به N کانال ساده تک‌تپ تبدیل می‌کند.',
    elevatorPitch:
      'اگر پرسیدند چرا Cyclic Prefix (کپی انتهای نماد در ابتدا) به جای صفر گذاشتن استفاده می‌شود: چون کپی چرخه‌ای باعث می‌شود کانولوشن خطی کانال تبدیل به کانولوشن دایره‌ای شود و در حوزه فرکانس (پس از FFT) فقط یک ضرب ساده (Single-Tap Equalizer) کافی باشد!',
    experiments: [
      {
        id: 'ofdm-cp-ok',
        title: 'آزمایش ۱: OFDM استاندارد (N=64, CP=16)',
        goal: 'عملکرد OFDM با پیشوند چرخه‌ای کافی (25% طول نماد) را مشاهده کنید.',
        whatToWatch: 'مقدار PAPR گزارش‌شده و تمیزی صورت فلکی پس از اکولایزر تک‌تپ فرکانسی.',
        config: {
          simType: 'ofdm',
          modulation: ModulationType.QPSK,
          ofdmSubcarriers: 64,
          ofdmCpLength: 16,
          snrMin: 0,
          snrMax: 12,
          snrStep: 2,
          symbolCount: 30000,
        },
      },
      {
        id: 'ofdm-16qam',
        title: 'آزمایش ۲: OFDM با 16-QAM و ۱۲۸ زیرحامل',
        goal: 'اثر افزایش تعداد زیرحامل‌ها روی نسبت توان پیک به میانگین (PAPR) را بررسی کنید.',
        whatToWatch: 'با بزرگ‌تر شدن N، احتمال هم‌فاز شدن زیرحامل‌ها و مقدار PAPR (بر حسب dB) بالا می‌رود.',
        config: {
          simType: 'ofdm',
          modulation: ModulationType.QAM16,
          ofdmSubcarriers: 128,
          ofdmCpLength: 16,
          snrMin: 2,
          snrMax: 14,
          snrStep: 2,
          symbolCount: 30000,
        },
      },
    ],
    questions: [
      {
        id: 'ofdm-q1',
        question: 'شرط لازم برای حذف کامل تداخل بین‌نمادی (ISI) در سیستم OFDM چیست؟',
        options: [
          'طول Cyclic Prefix حداقل به اندازه بیشینه تاخیر کانال باشد (T_CP ≥ τ_max)',
          'تعداد زیرحامل‌ها فرد باشد',
          'مدولاسیون حتماً BPSK باشد',
          'از فیلتر پایین‌گذر استفاده نشود',
        ],
        correctIndex: 0,
        explanation:
          'وقتی N_CP ≥ L - 1 باشد، تمام دنباله‌های تاخیری نماد قبلی درون بازه CP می‌افتند و با دور انداختن CP در گیرنده، تداخل بین‌نمادی کاملاً حذف می‌شود.',
      },
      {
        id: 'ofdm-q2',
        question: 'در پیاده‌سازی دیجیتال مدرن OFDM، عمل مدولاسیون در فرستنده و دمدولاسیون در گیرنده به ترتیب با کدام بلوک‌ها انجام می‌شود؟',
        options: [
          'فرستنده: FFT و گیرنده: IFFT',
          'فرستنده: IFFT و گیرنده: FFT',
          'هر دو با فیلتر کلستر',
          'فرستنده: ویتربی و گیرنده: همینگ',
        ],
        correctIndex: 1,
        explanation:
          'داده‌ها در حوزه فرکانس روی زیرحامل‌ها چیده می‌شوند و با IFFT به سیگنال حوزه زمان تبدیل شده و ارسال می‌گردند؛ گیرنده پس از حذف CP با FFT به حوزه فرکانس برمی‌گردد.',
      },
      {
        id: 'ofdm-q3',
        question: 'یکی از چالش‌های معروف سخت‌افزاری OFDM که باعث فشار روی تقویت‌کننده توان (PA) می‌شود چیست؟',
        options: [
          'نداشتن قابلیت ارسال داده روی 16-QAM',
          'نسبت بالای توان پیک به میانگین (High PAPR)',
          'نیاز به دو آنتن در فرستنده',
          'عدم امکان استفاده از کدگذاری کانال',
        ],
        correctIndex: 1,
        explanation:
          'جمع شدن N زیرحامل مستقل می‌تواند لحظاتی پیک‌های دامنه‌ای بسیار بزرگ ایجاد کند (PAPR بالا) که اگر تقویت‌کننده خطی نباشد دچار اعوجاج می‌شود.',
      },
    ],
  },

  coded: {
    simType: 'coded',
    titleFa: 'کدگذاری کانال (FEC): همینگ (7,4) و کانولوشن ویتربی',
    reference: 'Proakis & Salehi — فصل ۷',
    coreIntuition:
      'با افزودن بیت‌های افزونگی هوشمند (Redundancy) می‌توانیم بدون ارسال مجدد، خطاهای کانال را در گیرنده تصحیح کنیم. البته در SNRهای خیلی پایین، تقسیم انرژی روی بیت‌های اضافی باعث می‌شود کدگذاری کمی بدتر از حالت بدون کد عمل کند، اما بعد از نقطه تقاطع (Crossover) بهره کدگذاری (Coding Gain) فوق‌العاده‌ای می‌گیریم.',
    elevatorPitch:
      'اگر پرسیدند فرق Hamming(7,4) با Convolutional(1/2, K=3) چیست: همینگ یک کد بلوکی با فاصله مینیمم ۳ است که حداکثر ۱ خطا در هر ۷ بیت را اصلاح می‌کند، اما کد کانولوشن با حافظه و دیکودر ویتربی (به‌ویژه تصمیم نرم) فاصله آزاد ۵ دارد و بهره کدگذاری بسیار بالاتری می‌دهد.',
    experiments: [
      {
        id: 'coded-hamming',
        title: 'آزمایش ۱: کد بلوکی Hamming(7,4)',
        goal: 'بهره کدگذاری همینگ را با نرخ R=4/7 ببینید و توجه کنید در SNRهای بسیار پایین چه اتفاقی می‌افتد.',
        whatToWatch: 'در SNR بالا منحنی کدشده پایین‌تر از منحنی بدون کد قرار می‌گیرد (Coding Gain).',
        config: {
          simType: 'coded',
          modulation: ModulationType.BPSK,
          codingType: 'hamming74',
          snrMin: 0,
          snrMax: 10,
          snrStep: 1,
          symbolCount: 40000,
        },
      },
      {
        id: 'coded-conv',
        title: 'آزمایش ۲: کد کانولوشن (R=1/2, K=3) با دیکودر ویتربی',
        goal: 'قدرت بسیار بیشتر الگوریتم ویتربی نسبت به همینگ(7,4) را مشاهده کنید.',
        whatToWatch: 'افت بسیار تندتر BER به لطف فاصله آزاد d_free = 5 و تصمیم‌گیری دنباله‌ای ویتربی.',
        config: {
          simType: 'coded',
          modulation: ModulationType.BPSK,
          codingType: 'conv12k3',
          snrMin: 0,
          snrMax: 8,
          snrStep: 1,
          symbolCount: 40000,
        },
      },
    ],
    questions: [
      {
        id: 'coded-q1',
        question: 'کد بلوکی Hamming(7,4) دارای d_min = 3 است. این کد حداکثر چند خطای بیتی را در هر کلمه‌کد ۷ بیتی می‌تواند تصحیح کند؟',
        options: ['تصحیح ۱ خطا (t = ⌊(d_min - 1)/2⌋ = 1)', 'تصحیح ۳ خطا', 'فقط کشف خطا بدون تصحیح', 'تصحیح ۲ خطا'],
        correctIndex: 0,
        explanation: 'فرمول ظرفیت تصحیح خطا t = floor((d_min - 1) / 2) است. برای d_min = 3 نتیجه دقیقاً t = 1 خطا در هر بلوک ۷ بیتی است.',
      },
      {
        id: 'coded-q2',
        question: 'چرا در SNRهای خیلی پایین، سیستم کدگذاری‌شده گاهی BER بدتری از سیستم بدون کد دارد؟',
        options: [
          'چون دیکودر ویتربی در SNR پایین خاموش می‌شود',
          'چون انرژی هر بیت پیام بین بیت‌های افزونگی تقسیم می‌شود (کاهش Es) و تعداد خطاها از ظرفیت تصحیح کد بیشتر می‌شود',
          'چون نویز گاوسی غیرسفید می‌شود',
          'به دلیل خطای گرد کردن در کامپیوتر',
        ],
        correctIndex: 1,
        explanation:
          'کد با نرخ R انرژی هر بیت کدی را به R·Eb کاهش می‌دهد؛ وقتی نویز بسیار شدید است خطاها بیش از ظرفیت تصحیح کد شده و دیکودر حتی ممکن است خطای بیشتری تولید کند (پدیده Crossover).',
      },
      {
        id: 'coded-q3',
        question: 'الگوریتم ویتربی (Viterbi) در دیکد کردن کدهای کانولوشن چه کاری انجام می‌دهد؟',
        options: [
          'یافتن کوتاه‌ترین مسیر (بیشترین درست‌نمایی / MLSD) روی گراف Trellis با برنامه‌ریزی پویا',
          'محاسبه تبدیل فوریه سریع',
          'تخمین کانال ریلی',
          'حذف پیشوند چرخه‌ای',
        ],
        correctIndex: 0,
        explanation:
          'الگوریتم ویتربی یک الگوریتم برنامه‌ریزی پویا (Dynamic Programming) است که محتمل‌ترین دنباله بیت‌های ارسالی را روی نمودار Trellis پیدا می‌کند.',
      },
    ],
  },

  mimo: {
    simType: 'mimo',
    titleFa: 'سیستم چندآنتنی MIMO و کد فضا-زمان آلاموتی ۲×۱',
    reference: 'Proakis & Salehi — فصل ۱۴ (Alamouti 1998)',
    coreIntuition:
      'چطور بر محوشدگی عمیق ریلی غلبه کنیم؟ اگر سیگنال را از دو مسیر مستقل (دو آنتن فرستنده) بفرستیم، احتمال اینکه هر دو مسیر هم‌زمان در Deep Fade باشند بسیار ناچیز است! کد آلاموتی (Alamouti STBC) با یک ماتریس ۲×۲ متعامد، بدون نیاز به دانستن کانال در فرستنده، بهره تفکیک‌پذیری مرتبه ۲ (L=2) می‌دهد.',
    elevatorPitch:
      'اگر پرسیدند زیبایی ریاضی کد آلاموتی در چیست: ماتریس فضا-زمان آن متعامد است؛ بنابراین گیرنده فقط با چند جمع و ضرب خطی ساده (بدون معکوس‌گیری ماتریسی پیچیده!) دو نماد s1 و s2 را کاملاً از هم تفکیک می‌کند و شیب BER در ریلی ۲ برابر تندتر می‌شود!',
    experiments: [
      {
        id: 'mimo-1x1-baseline',
        title: 'آزمایش ۱: مبنای تک‌آنتنه SISO (1×1)',
        goal: 'ابتدا منحنی کند تک‌آنتنه (مرتبه دایورسیتی ۱) را ببینید تا قدرت آلاموتی را حس کنید.',
        whatToWatch: 'در SNR=14 dB خطای بیت هنوز نزدیک ۱٪ است.',
        config: {
          simType: 'mimo',
          modulation: ModulationType.BPSK,
          mimoConfig: '1x1',
          snrMin: 0,
          snrMax: 16,
          snrStep: 2,
          symbolCount: 40000,
        },
      },
      {
        id: 'mimo-alamouti',
        title: 'آزمایش ۲: کد فضا-زمان آلاموتی (2×1)',
        goal: 'شاهد دو برابر شدن شیب افت BER (مرتبه دایورسیتی L=2) در کانال ریلی باشید!',
        whatToWatch: 'در SNR=14 dB خطای بیت بیش از ۱۰ برابر بهتر از تک‌آنتنه می‌شود بدون نیاز به CSI در فرستنده.',
        config: {
          simType: 'mimo',
          modulation: ModulationType.BPSK,
          mimoConfig: '2x1-alamouti',
          snrMin: 0,
          snrMax: 16,
          snrStep: 2,
          symbolCount: 40000,
        },
      },
    ],
    questions: [
      {
        id: 'mimo-q1',
        question: 'مرتبه تفکیک‌پذیری (Diversity Order) در کد فضا-زمان آلاموتی ۲×۱ (دو آنتن فرستنده، یک گیرنده) چقدر است؟',
        options: ['L = 1', 'L = 2 (افت BER متناسب با 1/γ²)', 'L = 4', 'L = 0'],
        correctIndex: 1,
        explanation:
          'در آلاموتی ۲×۱ هر نماد از طریق دو کانال مستقل h1 و h2 ارسال می‌شود و بهره کل معادل |h1|² + |h2|² است که دقیقاً دایورسیتی مرتبه ۲ ایجاد می‌کند.',
      },
      {
        id: 'mimo-q2',
        question: 'آیا فرستنده در کد آلاموتی برای دستیابی به دایورسیتی کامل نیاز به دانستن وضعیت کانال (CSIT) دارد؟',
        options: [
          'بله، باید h1 و h2 را دقیق بداند',
          'خیر، فقط گیرنده نیاز به تخمین کانال (CSIR) دارد',
          'نه فرستنده و نه گیرنده هیچ‌کدام به تخمین کانال نیاز ندارند',
          'فقط در کانال AWGN نیاز دارد',
        ],
        correctIndex: 1,
        explanation:
          'یکی از دلایل شهرت جهانی مقاله آلاموتی (۱۹۹۸) و استفاده آن در 3G/4G/Wi-Fi همین است که بدون فیدبک کانال به فرستنده، دایورسیتی کامل ارسال را فراهم می‌کند.',
      },
      {
        id: 'mimo-q3',
        question: 'تفاوت اصلی بین «دایورسیتی (Diversity)» و «مالتی‌پلکسینگ فضایی (Spatial Multiplexing)» در MIMO چیست؟',
        options: [
          'هر دو یک چیز هستند',
          'دایورسیتی برای کاهش خطا (پایداری لینک) و مالتی‌پلکسینگ برای ارسال هم‌زمان چند جریان مستقل و افزایش ظرفیت (نرخ داده) است',
          'دایورسیتی فقط در فرکانس بالا کار می‌کند',
          'مالتی‌پلکسینگ نیازی به آنتن چندگانه ندارد',
        ],
        correctIndex: 1,
        explanation:
          'این مبادله معروف Diversity-Multiplexing Tradeoff (DMT) است: یا از آنتن‌ها برای ارسال تکراری امن‌تر استفاده می‌کنیم (آلاموتی) یا برای ارسال داده‌های مجزا و افزایش بیت‌ریت.',
      },
    ],
  },
};
