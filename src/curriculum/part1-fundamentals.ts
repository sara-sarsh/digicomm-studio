// src/curriculum/part1-fundamentals.ts
import { ChapterModule } from './types';

export const PART1_CHAPTERS: ChapterModule[] = [
  {
    id: 'ch01',
    chapterNumber: 1,
    part: 1,
    title: {
      fa: 'عناصر سیستم مخابرات دیجیتال و مدل کانال‌ها',
      en: 'Elements of a Digital Communication System & Channel Models',
    },
    subtitle: {
      fa: 'آشنایی با زنجیره فرستنده تا گیرنده و مدل ریاضی کانال‌های فیزیکی',
      en: 'End-to-end transceiver architecture and physical channel models',
    },
    reference: { chapter: 1, sections: '§1.1–1.3', pages: 'pp. 1–16' },
    overview: {
      fa: 'در فصل اول کتاب پروآکیس، معماری استاندارد هر سیستم مخابرات دیجیتال از منبع اطلاعات تا مقصد معرفی می‌شود: کدگذاری منبع (حذف افزونگی)، کدگذاری کانال (افزودن افزونگی کنترل‌شده)، مدولاتور و دمدولاتور. همچنین مدل‌های پایه کانال شامل کانال AWGN، کانال خطی با فیلتر باند محدود و کانال متغیر با زمان بررسی می‌شوند.',
      en: 'Chapter 1 introduces the canonical block diagram of a digital communication system—from information source, source encoder, channel encoder, and modulator through the physical channel to the receiver—along with mathematical models for AWGN, linear filter, and time-varying channels.',
    },
    intuition: [
      {
        fa: 'کدگذاری منبع و کانال دو عمل متضاد اما مکمل‌اند: اولی بیت‌های تکراری را فشرده می‌کند تا پهنای باند تلف نشود، دومی بیت‌های توازن هوشمند اضافه می‌کند تا نویز کانال قابل اصلاح باشد.',
        en: 'Source coding and channel coding act as duals: source coding removes natural redundancy for efficiency, while channel coding injects structured redundancy to combat channel noise.',
      },
      {
        fa: 'کیفیت لینک دیجیتال به نسبت انرژی هر بیت به چگالی طیف توان نویز (Eb/N0) وابسته است؛ یک دسی‌بل افزایش Eb/N0 می‌تواند نرخ خطا را یک مرتبه بزرگی کاهش دهد.',
        en: 'Digital link reliability is governed by Eb/N0; even a 1–2 dB shift in signal-to-noise ratio can change bit error rates by orders of magnitude.',
      },
    ],
    formulas: [
      {
        title: { fa: 'رابطه ظرفیت شانون در کانال AWGN', en: 'AWGN Channel Capacity' },
        latex: 'C = W \\log_2\\left(1 + \\frac{P}{N_0 W}\\right) \\quad [\\text{bits/s}]',
        explanation: {
          fa: 'حداکثر نرخ ارسال بدون خطا در پهنای باند W و توان سیگنال P.',
          en: 'Maximum reliable transmission rate over bandwidth W with signal power P.',
        },
        equationRef: 'Proakis §1.2–1.3',
      },
      {
        title: { fa: 'مدل کانال خطی متغیر با زمان و نویز جمع‌شونده', en: 'Linear Time-Varying Channel Model' },
        latex: 'r(t) = \\int_{-\\infty}^{\\infty} h(\\tau; t) s(t - \\tau)\\,d\\tau + n(t)',
        explanation: {
          fa: 'سیگنال دریافتی حاصل کانولوشن سیگنال ارسالی با پاسخ ضربه کانال به‌علاوه نویز گرمایی n(t) است.',
          en: 'Received waveform equals the convolution of transmitted signal with channel impulse response plus additive thermal noise n(t).',
        },
        equationRef: 'Proakis Eq. (1.3-3)',
      },
    ],
    signalChain: [
      {
        id: 'source',
        label: { fa: 'منبع و کدگذار منبع', en: 'Source & Encoder' },
        role: 'tx',
        description: { fa: 'تبدیل پیام به دنباله دودویی فشرده‌شده', en: 'Converts message to compressed binary bits' },
        probeView: 'bits',
      },
      {
        id: 'channel-enc',
        label: { fa: 'کدگذار کانال', en: 'Channel Encoder' },
        role: 'tx',
        description: { fa: 'افزودن بیت‌های توازن برای حفاظت در برابر نویز', en: 'Adds structured parity bits for error protection' },
        probeView: 'bits',
      },
      {
        id: 'channel',
        label: { fa: 'مدولاتور و کانال AWGN', en: 'Modulator & Channel' },
        role: 'channel',
        description: { fa: 'نگاشت روی موج حامل و افزوده‌شدن نویز گاوسی', en: 'Carrier modulation degraded by additive noise' },
        probeView: 'constellation',
      },
      {
        id: 'sink',
        label: { fa: 'دیکدر و مقصد', en: 'Decoder & Sink' },
        role: 'rx',
        description: { fa: 'آشکارسازی، تصحیح خطا و تحویل پیام به کاربر', en: 'Detection, error correction, and message recovery' },
        probeView: 'bits',
      },
    ],
    labMode: 'ch01-system-chain',
    controls: [
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'نسبت Eb/N0', en: 'Eb/N0 (SNR)' },
        min: -2,
        max: 20,
        step: 0.5,
        unit: 'dB',
        defaultValue: 8,
      },
      {
        type: 'range',
        key: 'bandwidthKhz',
        label: { fa: 'پهنای باند کانال (W)', en: 'Channel Bandwidth (W)' },
        min: 10,
        max: 200,
        step: 10,
        unit: 'kHz',
        defaultValue: 50,
      },
    ],
    presets: [
      {
        id: 'low-snr-link',
        title: { fa: 'کانال پرنویز ماهواره‌ای (Eb/N0 = 2 dB)', en: 'Noisy Satellite Link (Eb/N0 = 2 dB)' },
        description: { fa: 'مشاهده پراکندگی شدید ابر نقاط در کانال و ضرورت کدگذاری کانال', en: 'Observe severe constellation spread requiring channel coding' },
        params: { snrDb: 2, bandwidthKhz: 50 },
        highlightNodeId: 'channel',
      },
      {
        id: 'wideband-clean',
        title: { fa: 'کانال پهن‌باند تمیز (Eb/N0 = 14 dB)', en: 'Clean Wideband Channel (Eb/N0 = 14 dB)' },
        description: { fa: 'بیشینه ظرفیت و تفکیک کامل سمبل‌ها در گیرنده', en: 'High capacity and cleanly separated symbols at receiver' },
        params: { snrDb: 14, bandwidthKhz: 150 },
        highlightNodeId: 'sink',
      },
    ],
    monteCarloSimType: 'awgn',
  },
  {
    id: 'ch02',
    chapterNumber: 2,
    part: 1,
    title: {
      fa: 'تحلیل سیگنال و نمایش هندسی فضای سیگنال',
      en: 'Deterministic & Random Signal Analysis (Signal Space)',
    },
    subtitle: {
      fa: 'نمایش پایین‌گذر معادل، متعامدسازی گرام-اشمیت و کران‌های دم گاوسی',
      en: 'Lowpass equivalents, Gram-Schmidt orthogonalization & tail bounds',
    },
    reference: { chapter: 2, sections: '§2.1–2.9', pages: 'pp. 17–94' },
    overview: {
      fa: 'این فصل پل کلیدی میان شکل‌موج‌های پیوسته زمان و جبر خطی است. با روش گرام-اشمیت می‌توان هر مجموعه از M شکل‌موج را به ترکیبی خطی از N≤M تابع پایه متعامد تبدیل کرد تا تمام تحلیل‌های گیرنده و احتمال خطا در فضای اقلیدسی انجام شود.',
      en: 'Chapter 2 bridges continuous-time waveforms and Euclidean geometry. Using the Gram-Schmidt procedure, M arbitrary energy signals are represented as vectors in an N-dimensional space spanned by orthonormal basis functions φk(t).',
    },
    intuition: [
      {
        fa: 'هر سیگنال مدوله‌شده مثل یک نقطه در فضای برداری Nبعدی است؛ فاصله اقلیدسی میان دو نقطه مستقیماً احتمال اشتباه گرفتن آن‌ها توسط گیرنده را تعیین می‌کند.',
        en: 'Every modulated waveform acts as a point in N-dimensional Euclidean space; the distance between points dictates error probability.',
      },
      {
        fa: 'کران چرنوف e^{-x²/2} همیشه سقف بالایی ساده و نمایی برای تابع Q(x) ارائه می‌دهد و در تحلیل کدها بسیار کاربردی است.',
        en: 'The Chernoff bound exp(-x²/2) provides a tight, analytically tractable exponential upper bound on the Gaussian tail Q(x).',
      },
    ],
    formulas: [
      {
        title: { fa: 'بسط متعامد سیگنال‌ها (گرام-اشمیت)', en: 'Signal Space Expansion (Gram-Schmidt)' },
        latex: 's_m(t) = \\sum_{k=1}^{N} s_{mk}\\,\\phi_k(t), \\quad s_{mk} = \\int_0^T s_m(t)\\phi_k^*(t)\\,dt',
        explanation: {
          fa: 'هر شکل‌موج تنها با مختصات برداری s_m = [s_{m1}, ..., s_{mN}] مشخص می‌شود.',
          en: 'Each waveform is uniquely characterized by its projection vector on the orthonormal basis.',
        },
        equationRef: 'Proakis Eq. (2.2-15)',
      },
      {
        title: { fa: 'تابع Q(x) و کران چرنوف', en: 'Gaussian Q-Function & Chernoff Bound' },
        latex: 'Q(x) = \\frac{1}{\\sqrt{2\\pi}}\\int_x^{\\infty} e^{-u^2/2}\\,du \\le e^{-x^2/2} \\quad (x \\ge 0)',
        explanation: {
          fa: 'احتمال دم توزیع نرمال استاندارد و کران بالای نمایی آن.',
          en: 'Standard normal tail probability and its exponential Chernoff upper bound.',
        },
        equationRef: 'Proakis Eq. (2.3-10) & (2.4-14)',
      },
    ],
    signalChain: [
      {
        id: 'gs-basis',
        label: { fa: 'متعامدساز گرام-اشمیت', en: 'Gram-Schmidt Basis' },
        role: 'tx',
        description: { fa: 'استخراج توابع پایه متعامد φ₁(t) و φ₂(t)', en: 'Extracts orthonormal basis functions φ₁(t), φ₂(t)' },
        probeView: 'waveform',
      },
      {
        id: 'projections',
        label: { fa: 'مختصات فضای سیگنال', en: 'Signal Vector Space' },
        role: 'channel',
        description: { fa: 'ماتریس تصویر برداری و انرژی هر شکل‌موج', en: 'Projection coordinates and energy norms' },
        probeView: 'matrix',
      },
    ],
    labMode: 'ch02-signal-space',
    controls: [
      {
        type: 'range',
        key: 'tailXMax',
        label: { fa: 'دامنه محور x برای Q(x)', en: 'Domain x_max for Q(x)' },
        min: 2,
        max: 6,
        step: 0.5,
        defaultValue: 4.5,
      },
      {
        type: 'toggle',
        key: 'logScale',
        label: { fa: 'نمایش لگاریتمی محور عمودی', en: 'Logarithmic Y-Axis' },
        defaultValue: true,
      },
    ],
    presets: [
      {
        id: 'chernoff-gap',
        title: { fa: 'مقایسه کران چرنوف با تابع دقیق Q(x)', en: 'Chernoff Bound vs Exact Q(x)' },
        description: { fa: 'مشاهده فاصله تقریباً ثابت ۶ دسی‌بلی میان کران چرنوف و Q(x)', en: 'Inspect the tightness of exponential Chernoff bound at large x' },
        params: { tailXMax: 5, logScale: true },
        highlightNodeId: 'gs-basis',
      },
    ],
  },
  {
    id: 'ch03',
    chapterNumber: 3,
    part: 1,
    title: {
      fa: 'طرح‌های مدولاسیون دیجیتال و طیف توان',
      en: 'Digital Modulation Schemes & Power Spectral Density',
    },
    subtitle: {
      fa: 'مدولاسیون‌های بدون حافظه (PAM, PSK, QAM) و با حافظه (CPFSK, MSK) و تحلیل PSD',
      en: 'Memoryless (PAM, PSK, QAM), Continuous-Phase (CPFSK/MSK) & PSD',
    },
    reference: { chapter: 3, sections: '§3.1–3.4', pages: 'pp. 95–159' },
    overview: {
      fa: 'در فصل سوم، انواع مدولاسیون‌های بدون حافظه با نگاشت کد گری (Gray Coding) و همچنین مدولاسیون‌های با فاز پیوسته (CPFSK/MSK) برای جلوگیری از پرش فاز و کاهش لوب‌های جانبی طیف توان (PSD) بررسی می‌شوند.',
      en: 'Chapter 3 covers memoryless linear modulations (M-PAM, M-PSK, M-QAM with Gray mapping) as well as continuous-phase modulation with memory (CPFSK and MSK) and derives their power spectral densities.',
    },
    intuition: [
      {
        fa: 'در کدگذاری گری، دو نماد همسایه دقیقاً در یک بیت تفاوت دارند؛ بنابراین نویز کوچک معمولاً تنها یک خطای بیتی ایجاد می‌کند نه چند خطا.',
        en: 'Gray coding ensures adjacent constellation neighbors differ by only 1 bit, minimizing bit errors per symbol error.',
      },
      {
        fa: 'پرش‌های ناگهانی فاز در BPSK/QPSK با پالس مستطیلی باعث پهن شدن طیف (افت 1/f²) می‌شود، اما پیوسته‌نگه‌داشتن فاز در MSK افت بسیار تندتر (1/f⁴) و تداخل کانال مجاور کمتر ایجاد می‌کند.',
        en: 'Abrupt phase jumps in rectangular QPSK yield slow 1/f² spectral rolloff, whereas continuous phase in MSK achieves rapid 1/f⁴ sidelobe decay.',
      },
    ],
    formulas: [
      {
        title: { fa: 'شکل‌موج QAM و کدگذاری گری', en: 'Quadrature Amplitude Modulation (QAM)' },
        latex: 's_m(t) = A_{mc}\\,g_T(t)\\cos(2\\pi f_c t) - A_{ms}\\,g_T(t)\\sin(2\\pi f_c t)',
        explanation: {
          fa: 'حمل همزمان دو رشته مستقل روی حامل‌های متعامد کسینوس (I) و سینوس (Q).',
          en: 'Independent amplitude modulation on orthogonal in-phase (I) and quadrature (Q) carriers.',
        },
        equationRef: 'Proakis Eq. (3.2-19)',
      },
      {
        title: { fa: 'چگالی طیف توان مدولاسیون MSK', en: 'MSK Power Spectral Density' },
        latex: 'S_{\\text{MSK}}(f) = \\frac{16 A^2 T_b}{\\pi^2}\\left(\\frac{\\cos(2\\pi f T_b)}{1 - (4 f T_b)^2}\\right)^2',
        explanation: {
          fa: 'به دلیل پیوستگی فاز با شاخص h=0.5، لوب‌های جانبی با سرعت بالا محو می‌شوند.',
          en: 'Continuous phase with h=0.5 yields rapid sidelobe attenuation.',
        },
        equationRef: 'Proakis Eq. (3.4-63)',
      },
    ],
    signalChain: [
      {
        id: 'mapper',
        label: { fa: 'نگاشت گری و صورت فلکی', en: 'Gray Constellation Mapper' },
        role: 'tx',
        description: { fa: 'تبدیل گروه‌های k بیتی به نقاط مختلط I/Q', en: 'Maps k-bit tuples to complex I/Q points' },
        probeView: 'constellation',
      },
      {
        id: 'cpm-phase',
        label: { fa: 'درخت فاز CPFSK/MSK', en: 'CPM Phase Trajectory' },
        role: 'channel',
        description: { fa: 'تغییرات پیوسته فاز حامل در طول نمادها', en: 'Continuous carrier phase evolution over symbols' },
        probeView: 'waveform',
      },
      {
        id: 'psd',
        label: { fa: 'طیف‌سنج توان (PSD)', en: 'Power Spectral Analyzer' },
        role: 'rx',
        description: { fa: 'مقایسه لوب اصلی و لوب‌های فرعی QPSK و MSK', en: 'Compares mainlobe and sidelobe decay of QPSK vs MSK' },
        probeView: 'spectrum',
      },
    ],
    labMode: 'ch03-modulation-psd',
    controls: [
      {
        type: 'select',
        key: 'modulation',
        label: { fa: 'طرح مدولاسیون', en: 'Modulation Scheme' },
        options: [
          { value: '0', label: { fa: 'BPSK (1 bit/sym)', en: 'BPSK (1 bit/sym)' } },
          { value: '1', label: { fa: 'QPSK (2 bits/sym)', en: 'QPSK (2 bits/sym)' } },
          { value: '2', label: { fa: '16-QAM (4 bits/sym)', en: '16-QAM (4 bits/sym)' } },
          { value: '3', label: { fa: '64-QAM (6 bits/sym)', en: '64-QAM (6 bits/sym)' } },
        ],
        defaultValue: '2',
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'نسبت Eb/N0', en: 'Eb/N0' },
        min: 0,
        max: 24,
        step: 1,
        unit: 'dB',
        defaultValue: 14,
      },
      {
        type: 'range',
        key: 'cpmIndex',
        label: { fa: 'شاخص مدولاسیون فاز پیوسته (h)', en: 'CPM Modulation Index (h)' },
        min: 0.25,
        max: 1.0,
        step: 0.25,
        defaultValue: 0.5,
      },
      {
        type: 'range',
        key: 'rolloff',
        label: { fa: 'رول‌آف فیلتر طیفی (α)', en: 'Spectral Roll-off (α)' },
        min: 0,
        max: 1,
        step: 0.05,
        defaultValue: 0.35,
      },
    ],
    presets: [
      {
        id: 'qam64-high-snr',
        title: { fa: '64-QAM در راندمان طیفی بالا', en: '64-QAM High Spectral Efficiency' },
        description: { fa: 'فشردگی نقاط در 64-QAM و حساسیت زیاد به نویز', en: 'Dense 64-QAM grid showing tight noise margins' },
        params: { modulation: '3', snrDb: 18, cpmIndex: 0.5, rolloff: 0.25 },
        highlightNodeId: 'mapper',
      },
      {
        id: 'msk-spectrum',
        title: { fa: 'بررسی طیف MSK (h=0.5)', en: 'MSK Spectral Sidelobes (h=0.5)' },
        description: { fa: 'مقایسه افت بسیار سریع لوب‌های جانبی MSK نسبت به BPSK/QPSK', en: 'Compare rapid sidelobe decay of MSK against rectangular PSK' },
        params: { modulation: '1', snrDb: 12, cpmIndex: 0.5, rolloff: 0.35 },
        highlightNodeId: 'psd',
      },
    ],
    monteCarloSimType: 'awgn',
  },
  {
    id: 'ch04',
    chapterNumber: 4,
    part: 1,
    title: {
      fa: 'گیرنده‌های بهینه برای کانال‌های AWGN',
      en: 'Optimum Receivers for AWGN Channels',
    },
    subtitle: {
      fa: 'فیلتر منطبق (Matched Filter)، آشکارساز حداکثر درست‌نمایی (ML) و کران اجتماع',
      en: 'Matched filters, Maximum-Likelihood detection & Union Bound',
    },
    reference: { chapter: 4, sections: '§4.1–4.10', pages: 'pp. 160–289' },
    overview: {
      fa: 'فصل چهارم قلب طراحی گیرنده دیجیتال است: نشان می‌دهد برای بهینه‌سازی نسبت سیگنال به نویز و کمینه‌کردن احتمال خطای نماد، گیرنده باید از بانک فیلترهای منطبق یا همبسته‌ساز استفاده کرده و در لحظه t=T نمونه‌برداری و بر اساس نزدیک‌ترین فاصله اقلیدسی (آشکارساز ML) تصمیم بگیرد.',
      en: 'Chapter 4 derives the optimum MAP and ML receivers for AWGN channels: implementing correlation or matched-filter demodulators followed by minimum-Euclidean-distance decision regions.',
    },
    intuition: [
      {
        fa: 'پاسخ ضربه فیلتر منطبق دقیقاً قرینه زمانی شکل‌موج ارسالی است: h(t) = s(T - t). به همین دلیل بیشینه انرژی سیگنال دقیقاً در لحظه t = T جمع می‌شود.',
        en: 'The matched filter impulse response is the time-reversed pulse s(T - t), concentrating all signal energy into a single correlation peak at t = T.',
      },
      {
        fa: 'مدولاسیون‌های مرتبه بالای M-QAM پهنای باند کمتری می‌خواهند (Band-Limited)، در حالی که M-FSK متعامد با افزایش M قدرت خطازدایی خود را به قیمت پهنای باند بیشتر بهبود می‌دهد (Power-Limited).',
        en: 'High-order QAM saves bandwidth at the expense of power, whereas M-ary orthogonal FSK trades bandwidth for power efficiency.',
      },
    ],
    formulas: [
      {
        title: { fa: 'قاعده تصمیم‌گیری حداکثر درست‌نمایی (ML)', en: 'Maximum-Likelihood Distance Metric' },
        latex: '\\hat{m} = \\arg\\min_{1 \\le m \\le M} \\|\\mathbf{r} - \\mathbf{s}_m\\|^2',
        explanation: {
          fa: 'در کانال AWGN با احتمالات پیشین برابر، انتخاب نزدیک‌ترین نقطه صورت فلکی به بردار دریافتی بهینه است.',
          en: 'Under equiprobable symbols in AWGN, nearest-neighbor Euclidean detection minimizes error probability.',
        },
        equationRef: 'Proakis Eq. (4.2-15)',
      },
      {
        title: { fa: 'احتمال خطای بیت BPSK و QPSK', en: 'Exact BPSK / QPSK Bit Error Probability' },
        latex: 'P_b = Q\\left(\\sqrt{\\frac{2E_b}{N_0}}\\right) = \\frac{1}{2}\\operatorname{erfc}\\left(\\sqrt{\\frac{E_b}{N_0}}\\right)',
        explanation: {
          fa: 'نرخ خطای مرجع که برای مقایسه عملکرد تمام سیستم‌های مخابراتی استفاده می‌شود.',
          en: 'Benchmark bit error probability curve for coherent binary and quadrature phase modulation.',
        },
        equationRef: 'Proakis Eq. (4.3-13)',
      },
    ],
    signalChain: [
      {
        id: 'matched-filter',
        label: { fa: 'فیلتر منطبق h(t)=s(T-t)', en: 'Matched Filter Bank' },
        role: 'rx',
        description: { fa: 'بیشینه‌سازی SNR خروجی در لحظه نمونه‌برداری t = T', en: 'Maximizes output SNR at sampling instant t = T' },
        probeView: 'waveform',
      },
      {
        id: 'ml-detector',
        label: { fa: 'آشکارساز ML و نواحی تصمیم', en: 'ML Decision Regions' },
        role: 'rx',
        description: { fa: 'مرزبندی Voronoi و آشکارسازی کمترین فاصله', en: 'Voronoi decision boundaries and symbol slicing' },
        probeView: 'constellation',
      },
    ],
    labMode: 'ch04-awgn-matched',
    controls: [
      {
        type: 'select',
        key: 'pulseShape',
        label: { fa: 'شکل پالس پایه', en: 'Basis Pulse Shape' },
        options: [
          { value: 'rect', label: { fa: 'پالس مستطیلی (NRZ)', en: 'Rectangular Pulse' } },
          { value: 'halfsine', label: { fa: 'نیم‌سینوسی (MSK)', en: 'Half-Sine Pulse' } },
          { value: 'rrc', label: { fa: 'ریشه کسینوس بالارفته (RRC)', en: 'Root Raised Cosine' } },
        ],
        defaultValue: 'halfsine',
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'نسبت Eb/N0', en: 'Eb/N0' },
        min: -2,
        max: 18,
        step: 0.5,
        unit: 'dB',
        defaultValue: 7,
      },
    ],
    presets: [
      {
        id: 'mf-peak',
        title: { fa: 'خروجی مثلثی فیلتر منطبق مستطیلی', en: 'Triangular Matched Filter Peak' },
        description: { fa: 'خودهمبستگی پالس مستطیلی خروجی مثلثی با قله دقیق در t=T می‌سازد', en: 'Rectangular pulse yields triangular autocorrelation peaking at t=T' },
        params: { pulseShape: 'rect', snrDb: 10 },
        highlightNodeId: 'matched-filter',
      },
      {
        id: 'noisy-ml',
        title: { fa: 'آستانه خطا در SNR پایین (2 dB)', en: 'High-Noise ML Crossings (2 dB)' },
        description: { fa: 'عبور نقاط نویزی از مرزهای تصمیم و افزایش خطای سمبل', en: 'Observe noise points crossing Voronoi decision boundaries' },
        params: { pulseShape: 'halfsine', snrDb: 2 },
        highlightNodeId: 'ml-detector',
      },
    ],
    monteCarloSimType: 'awgn',
  },
  {
    id: 'ch05',
    chapterNumber: 5,
    part: 1,
    title: {
      fa: 'همگام‌سازی فاز حامل و زمان‌بندی نماد',
      en: 'Carrier Phase & Symbol Timing Synchronization',
    },
    subtitle: {
      fa: 'تخمین حداکثر درست‌نمایی، حلقه قفل فاز (PLL / Costas) و گاردنر/Early-Late',
      en: 'ML Parameter Estimation, Costas PLL & Early-Late Timing Recovery',
    },
    reference: { chapter: 5, sections: '§5.1–5.4', pages: 'pp. 290–329' },
    overview: {
      fa: 'در گیرنده واقعی، فاز و فرکانس اسیلاتور محلی دقیقاً با فرستنده منطبق نیست و ساعت نمونه‌برداری نیز انحراف دارد. فصل پنجم روش‌های حلقه قفل فاز (PLL / Costas Loop) برای قفل‌شدن روی فاز حامل و روش‌های Early-Late Gate برای یافتن قله چشم نماد را تشریح می‌کند.',
      en: 'Chapter 5 addresses practical receiver synchronization: deriving ML carrier-phase and symbol-timing estimators, implemented via Phase-Locked Loops (Costas loop) and Early-Late Gate timing loops.',
    },
    intuition: [
      {
        fa: 'حتی یک اختلاف فرکانس کوچک باعث می‌شود کل صورت فلکی مثل یک چرخ در حال چرخش باشد؛ حلقه Costas خطای فاز را اندازه‌گیری و به NCO فیدبک می‌دهد تا صورت فلکی روی محورهای I/Q قفل شود.',
        en: 'Any residual frequency offset continuously spins the constellation; a Costas loop feeds the detected phase error back into an NCO to arrest rotation.',
      },
      {
        fa: 'بهره حلقه (Loop Bandwidth) یک مصالحه است: بهره بزرگ قفل شدن را سریع می‌کند اما نویز بیشتری را عبور می‌دهد (جیتر فاز بالا).',
        en: 'Loop gain trades acquisition speed against steady-state phase jitter caused by channel noise.',
      },
    ],
    formulas: [
      {
        title: { fa: 'آشکارساز خطای فاز تصمیم‌محور', en: 'Decision-Directed Phase Error Detector' },
        latex: 'e_\\theta[n] = \\operatorname{Im}\\left\\{ z[n]\\,\\hat{a}^*[n] \\right\\} \\propto \\sin(\\theta - \\hat{\\theta})',
        explanation: {
          fa: 'ضرب مختلط سمبل چرخش‌داده‌شده در مزدوج تصمیم نزدیک‌ترین سمبل، خطای فاز را تخمین می‌زند.',
          en: 'Cross-product between derotated sample and hard symbol decision drives the PLL.',
        },
        equationRef: 'Proakis §5.2-4',
      },
      {
        title: { fa: 'آشکارساز خطای زمان‌بندی Early-Late', en: 'Early-Late Timing Error Metric' },
        latex: 'e_\\tau = |y(\\hat{\\tau} + \\delta)|^2 - |y(\\hat{\\tau} - \\delta)|^2',
        explanation: {
          fa: 'تقارن پالس فیلتر منطبق باعث می‌شود در قله صحیح (τ=0)، نمونه زودهنگام و دیرهنگام انرژی برابر داشته باشند.',
          en: 'Pulse symmetry guarantees equal early and late energy only at the true sampling peak.',
        },
        equationRef: 'Proakis §5.3-2',
      },
    ],
    signalChain: [
      {
        id: 'rx-offset',
        label: { fa: 'ورودی با آفست فاز/فرکانس', en: 'Uncorrected Carrier Offset' },
        role: 'channel',
        description: { fa: 'صورت فلکی چرخیده پیش از قفل شدن حلقه', en: 'Rotated/spinning constellation prior to carrier lock' },
        probeView: 'constellation',
      },
      {
        id: 'loop-filter',
        label: { fa: 'فیلتر حلقه و همگرایی PLL', en: 'PLL Loop Filter Tracking' },
        role: 'rx',
        description: { fa: 'روند کاهش خطای فاز تا صفر در طول نمادها', en: 'Phase error trajectory converging toward 0°' },
        probeView: 'waveform',
      },
      {
        id: 'locked-rx',
        label: { fa: 'خروجی همگام‌شده (Costas)', en: 'Locked QPSK Output' },
        role: 'rx',
        description: { fa: 'صورت فلکی تثبیت‌شده پس از همگام‌سازی', en: 'Stabilized constellation after carrier lock' },
        probeView: 'constellation',
      },
    ],
    labMode: 'ch05-synchronization',
    controls: [
      {
        type: 'range',
        key: 'phaseOffsetDeg',
        label: { fa: 'آفست فاز اولیه (θ₀)', en: 'Initial Phase Offset (θ₀)' },
        min: -45,
        max: 45,
        step: 1,
        unit: '°',
        defaultValue: 32,
      },
      {
        type: 'range',
        key: 'freqOffset',
        label: { fa: 'انحراف فرکانس نرمال‌شده (Δf·T)', en: 'Freq Offset (Δf·T)' },
        min: 0,
        max: 0.02,
        step: 0.001,
        defaultValue: 0.005,
      },
      {
        type: 'range',
        key: 'loopGain',
        label: { fa: 'بهره حلقه (Kp)', en: 'Loop Gain (Kp)' },
        min: 0.02,
        max: 0.35,
        step: 0.01,
        defaultValue: 0.14,
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'نسبت Eb/N0', en: 'Eb/N0' },
        min: 4,
        max: 22,
        step: 1,
        unit: 'dB',
        defaultValue: 14,
      },
    ],
    presets: [
      {
        id: 'fast-lock',
        title: { fa: 'قفل سریع در حضور انحراف فرکانسی', en: 'Fast Acquisition with Freq Drift' },
        description: { fa: 'مشاهده بسته شدن حلقه مرتبه دوم بر روی آفست فرکانسی', en: '2nd-order loop tracks out frequency drift smoothly' },
        params: { phaseOffsetDeg: 38, freqOffset: 0.008, loopGain: 0.18, snrDb: 15 },
        highlightNodeId: 'loop-filter',
      },
      {
        id: 'sluggish-pll',
        title: { fa: 'بهره بسیار پایین و ناتوانی در قفل', en: 'Under-damped / Sluggish Loop' },
        description: { fa: 'کاهش بهره حلقه هنگام وجود انحراف فرکانس باعث لغزش فاز می‌شود', en: 'Insufficient loop gain fails to track large frequency offset' },
        params: { phaseOffsetDeg: 35, freqOffset: 0.018, loopGain: 0.03, snrDb: 12 },
        highlightNodeId: 'locked-rx',
      },
    ],
  },
];
