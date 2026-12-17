// src/curriculum/part4-fading-mimo-multiuser.ts
import { ChapterModule } from './types';

export const PART4_CHAPTERS: ChapterModule[] = [
  {
    id: 'ch13',
    chapterNumber: 13,
    part: 4,
    title: {
      fa: 'کانال‌های محوشدگی ۱: مشخصه‌سازی، دایورسیتی و RAKE',
      en: 'Fading Channels I: Characterization, Diversity & RAKE Receiver',
    },
    subtitle: {
      fa: 'مدل‌های ریلی، رایسی (K-factor)، شیفت داپلر و ترکیب دایورسیتی MRC',
      en: 'Rayleigh/Rician Models, Delay/Doppler Spread & MRC Diversity',
    },
    reference: { chapter: 13, sections: '§13.1–13.6', pages: 'pp. 830–898' },
    overview: {
      fa: 'فصل سیزدهم فیزیک کانال‌های بی‌سیم چندمسیره را مدل‌سازی می‌کند: گسترش تاخیر و پهنای باند همدوسی، شیفت داپلر و زمان همدوسی، توزیع آماری ریلی (NLOS) و رایسی (LOS با فاکتور K) و نحوه بازیابی شیب سریع افت خطا از طریق دایورسیتی (SC, EGC, MRC) و گیرنده RAKE.',
      en: 'Chapter 13 characterizes multipath wireless channels—delay spread, coherence bandwidth, Doppler spread, Rayleigh & Rician statistical models—and demonstrates how diversity combining (MRC, EGC, Selection) and RAKE demodulators overcome deep fades.',
    },
    intuition: [
      {
        fa: 'در کانال AWGN، خطا با افزایش SNR به‌صورت نمایی سقوط می‌کند؛ اما در محوشدگی ریلی تک‌شاخه (L=1)، به دلیل افت‌های عمیق، نرخ خطا بسیار کند و خطی (با شیب 1/SNR) کم می‌شود.',
        en: 'Unlike exponential decay in AWGN, single-branch Rayleigh fading BER decays slowly as 1/SNR due to deep multipath fades.',
      },
      {
        fa: 'اضافه‌کردن L شاخه مستقل دایورسیتی با ترکیب‌کننده MRC، شیب منحنی BER را از مرتبه ۱ به مرتبه L می‌رساند.',
        en: 'Maximal Ratio Combining (MRC) across L independent branches restores steep L-th order BER slope.',
      },
    ],
    formulas: [
      {
        title: { fa: 'نرخ خطای BPSK در ریلی و با L شاخه دایورسیتی MRC', en: 'Rayleigh & L-Branch MRC BER' },
        latex: 'P_b(L=1) = \\frac{1}{2}\\left(1 - \\sqrt{\\frac{\\bar{\\gamma}}{1+\\bar{\\gamma}}}\\right), \\quad P_b(L) \\approx \\binom{2L-1}{L}\\frac{1}{(4\\bar{\\gamma})^L}',
        explanation: {
          fa: 'دایورسیتی مرتبه L توان مخرج را به L می‌رساند و عملاً افت محوشدگی را مهار می‌کند.',
          en: 'Diversity order L raises the SNR decay exponent from 1 to L.',
        },
        equationRef: 'Proakis Eq. (13.3-7) & (13.4-15)',
      },
      {
        title: { fa: 'فاکتور K در محوشدگی رایسی', en: 'Rician K-Factor' },
        latex: 'K = \\frac{s^2}{2\\sigma^2} \\quad (K=0 \\to \\text{Rayleigh}, \\; K\\to\\infty \\to \\text{AWGN})',
        explanation: {
          fa: 'نسبت توان مسیر دید مستقیم (LOS) به مجموع توان مسیرهای پراکنده.',
          en: 'Ratio of line-of-sight specular power to diffuse multipath scatter power.',
        },
        equationRef: 'Proakis §13.1-2',
      },
    ],
    signalChain: [
      {
        id: 'fading-ch',
        label: { fa: 'کانال محوشدگی ریلی / رایسی', en: 'Rayleigh/Rician Channel' },
        role: 'channel',
        description: { fa: 'تغییرات تصادفی دامنه و فاز حامل بر اثر چندمسیره‌بودن', en: 'Multipath amplitude/phase fluctuations with Doppler' },
        probeView: 'constellation',
      },
    ],
    labMode: 'ch13-fading-diversity',
    controls: [
      {
        type: 'range',
        key: 'ricianK',
        label: { fa: 'فاکتور K رایسی (0 = ریلی کامل)', en: 'Rician K-Factor (0 = Rayleigh)' },
        min: 0,
        max: 15,
        step: 1,
        defaultValue: 0,
      },
      {
        type: 'range',
        key: 'diversityL',
        label: { fa: 'مرتبه دایورسیتی MRC (L شاخه)', en: 'MRC Diversity Branches (L)' },
        min: 1,
        max: 4,
        step: 1,
        defaultValue: 2,
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'نسبت SNR مرجع', en: 'Reference SNR' },
        min: 0,
        max: 24,
        step: 1,
        unit: 'dB',
        defaultValue: 12,
      },
    ],
    presets: [
      {
        id: 'mrc-4branch',
        title: { fa: 'دایورسیتی ۴ شاخه MRC در برابر ریلی ۱×۱', en: '4-Branch MRC vs 1-Branch Rayleigh' },
        description: { fa: 'مشاهده جهش چشمگیر شیب BER با افزایش شاخه‌های دریافت مستقل', en: 'Compare steep L=4 MRC curve against shallow L=1 Rayleigh fading' },
        params: { ricianK: 0, diversityL: 4, snrDb: 12 },
      },
    ],
    monteCarloSimType: 'rayleigh',
  },
  {
    id: 'ch14',
    chapterNumber: 14,
    part: 4,
    title: {
      fa: 'کانال‌های محوشدگی ۲: ظرفیت، احتمال قطعی و درهم‌تنیدگی',
      en: 'Fading Channels II: Ergodic/Outage Capacity & Interleaving',
    },
    subtitle: {
      fa: 'ظرفیت ارگودیک در برابر ظرفیت قطعی (Outage) و شکستن خطای دسته‌ای با Interleaver',
      en: 'Ergodic vs Outage Capacity, Bit-Interleaved Coding & Diversity Coding',
    },
    reference: { chapter: 14, sections: '§14.1–14.8', pages: 'pp. 899–965' },
    overview: {
      fa: 'فصل چهاردهم ظرفیت تئوریک اطلاعات را در کانال‌های محوشدگی بررسی می‌کند: در محوشدگی سریع میانگین زمانی ظرفیت (ظرفیت ارگودیک) به دست می‌آید، اما در محوشدگی آهسته احتمال افت لحظه‌ای ظرفیت زیر نرخ هدف (احتمال قطعی یا Outage) معیار اصلی است. همچنین نقش درهم‌تنیدگی (Interleaving) در تبدیل خطاهای دسته‌ای به خطای مستقل بررسی می‌شود.',
      en: 'Chapter 14 analyzes information-theoretic limits under fading—ergodic capacity for fast fading vs outage probability for slow fading—and explains how interleaving transforms correlated burst fades into independent bit errors for FEC.',
    },
    intuition: [
      {
        fa: 'به دلیل تقعر تابع لگاریتم (نامساوی ینسن)، ظرفیت ارگودیک کانال محوشدگی همیشه کمی کمتر از ظرفیت کانال AWGN با همان میانگین SNR است.',
        en: 'By Jensen’s inequality on the concave log function, ergodic fading capacity is strictly lower than AWGN capacity at the same mean SNR.',
      },
    ],
    formulas: [
      {
        title: { fa: 'ظرفیت ارگودیک و احتمال قطعی در ریلی', en: 'Ergodic Capacity & Outage Probability' },
        latex: 'C_{\\text{erg}} = \\mathbb{E}\\left[\\log_2(1 + \\bar{\\gamma}|h|^2)\\right], \\quad P_{\\text{out}}(R) = 1 - \\exp\\left(-\\frac{2^R - 1}{\\bar{\\gamma}}\\right)',
        explanation: {
          fa: 'احتمال آنکه ظرفیت لحظه‌ای کانال به زیر نرخ ارسالی R سقوط کند.',
          en: 'Probability that instantaneous fading channel capacity drops below target transmission rate R.',
        },
        equationRef: 'Proakis §14.2-1 & Eq. (14.2-14)',
      },
    ],
    signalChain: [
      {
        id: 'interleaver',
        label: { fa: 'درهم‌تنیده‌گر ماتریسی (Interleaver)', en: 'Block Interleaver 3×4' },
        role: 'tx',
        description: { fa: 'نوشتن سطری و خواندن ستونی برای پخش‌کردن خطاهای دسته‌ای محوشدگی', en: 'Writes row-wise and reads column-wise to break burst fades' },
        probeView: 'bits',
      },
    ],
    labMode: 'ch14-fading-capacity',
    controls: [
      {
        type: 'range',
        key: 'targetRate',
        label: { fa: 'نرخ هدف ارسال (R)', en: 'Target Rate R (bits/s/Hz)' },
        min: 0.5,
        max: 4.0,
        step: 0.25,
        defaultValue: 1.5,
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'میانگین SNR', en: 'Average SNR' },
        min: 0,
        max: 24,
        step: 1,
        unit: 'dB',
        defaultValue: 10,
      },
    ],
    presets: [
      {
        id: 'high-rate-outage',
        title: { fa: 'احتمال قطعی بالا در نرخ 3 bps/Hz', en: 'High Outage at R = 3 bps/Hz' },
        description: { fa: 'مشاهده نیاز به SNR بسیار بالا برای نگه داشتن قطعی زیر ۱٪', en: 'Observe high SNR requirement to keep outage probability below 1%' },
        params: { targetRate: 3.0, snrDb: 12 },
        highlightNodeId: 'interleaver',
      },
    ],
    monteCarloSimType: 'rician',
  },
  {
    id: 'ch15',
    chapterNumber: 15,
    part: 4,
    title: {
      fa: 'سیستم‌های چندآنتنی (MIMO و کد فضا-زمان آلاموتی)',
      en: 'Multiple-Antenna Systems (MIMO Capacity & Alamouti STBC)',
    },
    subtitle: {
      fa: 'تجزیه SVD ماتریس کانال، مصالحه مالتی‌پلکسینگ-دایورسیتی و کد فضا-زمان ۲×۱',
      en: 'SVD Parallel Eigenmodes, Spatial Multiplexing vs Alamouti Diversity',
    },
    reference: { chapter: 15, sections: '§15.1–15.4', pages: 'pp. 966–1027' },
    overview: {
      fa: 'فصل پانزدهم سیستم‌های چندورودی-چندخروجی (MIMO) را تشریح می‌کند: استفاده از آنتن‌های متعدد هم می‌تواند ظرفیت کانال را به‌صورت خطی با min(Nt, Nr) افزایش دهد (مالتی‌پلکسینگ فضایی با SVD) و هم می‌تواند با کدگذاری فضا-زمان آلاموتی مرتبه دایورسیتی Nt×Nr را بدون نیاز به آگاهی فرستنده از کانال فراهم کند.',
      en: 'Chapter 15 explores MIMO wireless systems: decomposing the Nr×Nt channel matrix via SVD into min(Nt, Nr) parallel eigen-channels for linear capacity scaling, and achieving full transmit diversity with the orthogonal Alamouti Space-Time Block Code.',
    },
    intuition: [
      {
        fa: 'در سیستم 4×4 MIMO در SNR بالا، ظرفیت تقریباً ۴ برابر سیستم تک‌آنتنه می‌شود بدون آنکه پهنای باند یا توان کل اضافی مصرف شود!',
        en: 'A 4×4 MIMO link scales capacity nearly 4× at high SNR with zero extra bandwidth or total transmit power.',
      },
      {
        fa: 'ماتریس کد آلاموتی دو سمبل را طوری در دو زمان و دو آنتن می‌فرستد که گیرنده با یک ترکیب خطی ساده، تداخل دو سمبل را با هم کاملاً صفر می‌کند.',
        en: 'Alamouti STBC arranges s₁, s₂ orthogonally across two antennas and two slots so linear combining decouples them completely.',
      },
    ],
    formulas: [
      {
        title: { fa: 'ظرفیت شانون کانال MIMO', en: 'MIMO Channel Capacity' },
        latex: 'C = \\log_2 \\det\\left(\\mathbf{I}_{N_r} + \\frac{\\rho}{N_t}\\mathbf{H}\\mathbf{H}^H\\right) = \\sum_{i=1}^{r} \\log_2\\left(1 + \\frac{\\rho}{N_t}\\lambda_i\\right)',
        explanation: {
          fa: 'بر اساس تجزیه مقادیر تکین (SVD)، کانال ماتریسی به r زیرکانال مستقل با بهره‌های λ_i تبدیل می‌شود.',
          en: 'SVD decomposes the MIMO matrix channel into r independent spatial eigen-subchannels.',
        },
        equationRef: 'Proakis Eq. (15.2-10)',
      },
      {
        title: { fa: 'ماتریس کد فضا-زمان آلاموتی ۲×۱', en: 'Alamouti 2×1 STBC Matrix' },
        latex: '\\mathbf{S} = \\begin{bmatrix} s_1 & s_2 \\\\ -s_2^* & s_1^* \\end{bmatrix}, \\quad P_b \\approx \\frac{1}{4}(1 - \\mu)^2(2 + \\mu)',
        explanation: {
          fa: 'کسب بهره دایورسیتی کامل مرتبه L = 2 با یک آنتن گیرنده.',
          en: 'Delivers full 2nd-order transmit diversity without transmitter CSI.',
        },
        equationRef: 'Proakis §15.4-3',
      },
    ],
    signalChain: [
      {
        id: 'mimo-rx',
        label: { fa: 'آشکارساز خطی آلاموتی / MIMO', en: 'Alamouti / MIMO Combiner' },
        role: 'rx',
        description: { fa: 'جداسازی متعامد سمبل‌ها و نمایش ابر نقاط قفل‌شده', en: 'Orthogonal space-time combining in I/Q plane' },
        probeView: 'constellation',
      },
    ],
    labMode: 'ch15-mimo-svd',
    controls: [
      {
        type: 'range',
        key: 'numAntennas',
        label: { fa: 'تعداد آنتن‌ها (N×N MIMO)', en: 'Antenna Array Size (N×N)' },
        min: 1,
        max: 4,
        step: 1,
        defaultValue: 3,
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'نسبت SNR کل (ρ)', en: 'Total SNR (ρ)' },
        min: 0,
        max: 25,
        step: 1,
        unit: 'dB',
        defaultValue: 15,
      },
    ],
    presets: [
      {
        id: 'mimo-4x4',
        title: { fa: 'ظرفیت ۴×۴ MIMO در مقایسه با SISO', en: '4×4 MIMO Multiplexing Gain' },
        description: { fa: 'رشد خطی ظرفیت برحسب تعداد آنتن‌ها در محیط چندمسیره غنی', en: 'Linear capacity growth vs SISO in rich multipath scattering' },
        params: { numAntennas: 4, snrDb: 18 },
      },
    ],
    monteCarloSimType: 'mimo',
  },
  {
    id: 'ch16',
    chapterNumber: 16,
    part: 4,
    title: {
      fa: 'مخابرات چندکاربره، تشخیص چندکاربره CDMA و ALOHA',
      en: 'Multiuser Communications (MAC Capacity, CDMA MUD & ALOHA)',
    },
    subtitle: {
      fa: 'پنج‌ضلعی ظرفیت MAC، مشکل دور-نزدیک (Near-Far)، آشکارساز SIC/Decorrelator و Slotted ALOHA',
      en: 'MAC Capacity Region, CDMA Near-Far Resistance, SIC & Random Access',
    },
    reference: { chapter: 16, sections: '§16.1–16.5', pages: 'pp. 1028–1084' },
    overview: {
      fa: 'در فصل پایانی کتاب پروآکیس، اشتراک‌گذاری یک کانال میان چندین کاربر بررسی می‌شود: ناحیه ظرفیت پنج‌ضلعی دسترسی چندگانه (MAC)، غلبه بر مشکل دور-نزدیک در CDMA با آشکارسازهای Decorrelator و حذف تداخل متوالی (SIC)، پیش‌کدگذاری کانال پخش و پروتکل‌های دسترسی تصادفی Pure/Slotted ALOHA.',
      en: 'Chapter 16 covers multiuser communications: FDMA/TDMA/CDMA capacity regions, CDMA multiuser detection (Decorrelator, MMSE, Successive Interference Cancellation) to defeat the Near-Far problem, MU-MIMO broadcast precoding, and ALOHA random-access throughput.',
    },
    intuition: [
      {
        fa: 'در گیرنده مرسوم CDMA، یک کاربر نزدیک با توان بالا می‌تواند کاربر ضعیف‌تر را کاملاً کور کند (مشکل Near-Far)؛ اما حذف متوالی تداخل (SIC) ابتدا کاربر قوی را دیکد و از سیگنال کم می‌کند تا کاربر ضعیف در محیطی تمیز آشکار شود.',
        en: 'A loud nearby interferer blinds a conventional matched filter (Near-Far problem), whereas SIC decodes and subtracts the strong user first, leaving a clean signal for the weak user.',
      },
      {
        fa: 'هم‌زمان‌سازی بازه‌های زمانی در Slotted ALOHA بازه برخورد بسته‌ها را نصف می‌کند و حداکثر گذردهی را از 18.4% به 36.8% دو برابر می‌سازد.',
        en: 'Slotting transmissions halves the packet collision window, doubling peak ALOHA throughput from 1/(2e) ≈ 18.4% to 1/e ≈ 36.8%.',
      },
    ],
    formulas: [
      {
        title: { fa: 'مرزهای ناحیه ظرفیت دوکاربره MAC', en: '2-User Gaussian MAC Capacity Region' },
        latex: 'R_1 \\le \\log_2(1 + P_1/N_0), \\quad R_2 \\le \\log_2(1 + P_2/N_0), \\quad R_1 + R_2 \\le \\log_2\\left(1 + \\frac{P_1 + P_2}{N_0}\\right)',
        explanation: {
          fa: 'نقاط گوشه پنج‌ضلعی با روش حذف متوالی تداخل (SIC) قابل دستیابی هستند.',
          en: 'The sum-rate corner points of the MAC pentagon are achieved via Successive Interference Cancellation.',
        },
        equationRef: 'Proakis §16.2',
      },
      {
        title: { fa: 'گذردهی پروتکل‌های Pure و Slotted ALOHA', en: 'Pure vs Slotted ALOHA Throughput' },
        latex: 'S_{\\text{Pure}} = G e^{-2G} \\;\\left(S_{\\max} = \\frac{1}{2e}\\right), \\qquad S_{\\text{Slotted}} = G e^{-G} \\;\\left(S_{\\max} = \\frac{1}{e}\\right)',
        explanation: {
          fa: 'وابستگی گذردهی شبکه تصادفی به بار ترافیکی ارائه‌شده G.',
          en: 'Random-access network throughput as a function of offered packet traffic load G.',
        },
        equationRef: 'Proakis Eq. (16.5-1) & (16.5-3)',
      },
    ],
    signalChain: [
      {
        id: 'multiuser-rx',
        label: { fa: 'آشکارساز چندکاربره (Decorrelator / SIC)', en: 'Multiuser Detector (MUD)' },
        role: 'rx',
        description: { fa: 'تفکیک کاربران همزمان در حضور تداخل متقابل', en: 'Separates simultaneous CDMA users under cross-correlation' },
        probeView: 'constellation',
      },
    ],
    labMode: 'ch16-multiuser-mac',
    controls: [
      {
        type: 'select',
        key: 'viewMode',
        label: { fa: 'نمودار آزمایشگاه فصل ۱۶', en: 'Ch. 16 Lab View' },
        options: [
          { value: 'nearfar', label: { fa: 'مقاومت Near-Far در CDMA (MF vs Decorrelator vs SIC)', en: 'CDMA Near-Far (MF vs Decorrelator vs SIC)' } },
          { value: 'aloha', label: { fa: 'گذردهی دسترسی تصادفی Pure vs Slotted ALOHA', en: 'Random Access: Pure vs Slotted ALOHA' } },
        ],
        defaultValue: 'nearfar',
      },
      {
        type: 'range',
        key: 'crossCorr',
        label: { fa: 'ضریب همبستگی متقابل کدها (ρ)', en: 'Code Cross-Correlation (ρ)' },
        min: 0.05,
        max: 0.6,
        step: 0.05,
        defaultValue: 0.25,
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'SNR کاربر مطلوب', en: 'Desired User SNR' },
        min: 4,
        max: 16,
        step: 1,
        unit: 'dB',
        defaultValue: 10,
      },
    ],
    presets: [
      {
        id: 'near-far-collapse',
        title: { fa: 'فروپاشی فیلتر منطبق در برابر برتری SIC', en: 'MF Collapse vs SIC Near-Far Resilience' },
        description: { fa: 'با همبستگی ρ=0.35، خطای MF به ۰.۵ می‌رسد اما Decorrelator و SIC مقاوم می‌مانند', en: 'At ρ=0.35, conventional MF hits 0.5 BER floor while Decorrelator & SIC stay robust' },
        params: { viewMode: 'nearfar', crossCorr: 0.35, snrDb: 10 },
      },
      {
        id: 'aloha-peak',
        title: { fa: 'مقایسه سقف گذردهی ALOHA', en: 'Pure vs Slotted ALOHA Peak' },
        description: { fa: 'مشاهده دو برابر شدن ظرفیت شبکه در Slotted ALOHA در بار G=1', en: 'Observe 2× peak throughput improvement at G=1 in Slotted ALOHA' },
        params: { viewMode: 'aloha', crossCorr: 0.25, snrDb: 10 },
      },
    ],
  },
];
