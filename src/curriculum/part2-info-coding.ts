// src/curriculum/part2-info-coding.ts
import { ChapterModule } from './types';

export const PART2_CHAPTERS: ChapterModule[] = [
  {
    id: 'ch06',
    chapterNumber: 6,
    part: 2,
    title: {
      fa: 'مقدمه‌ای بر نظریه اطلاعات و ظرفیت کانال',
      en: 'Introduction to Information Theory & Channel Capacity',
    },
    subtitle: {
      fa: 'آنتروپی شانون، کدگذاری هافمن، ظرفیت BSC/AWGN و حد بنیادی -1.59 dB',
      en: 'Shannon Entropy, Huffman Coding, Channel Capacity & -1.59 dB Limit',
    },
    reference: { chapter: 6, sections: '§6.1–6.8', pages: 'pp. 330–399' },
    overview: {
      fa: 'فصل ششم بنیان‌های نظری مخابرات را پایه‌گذاری می‌کند: آنتروپی منبع H(X) به‌عنوان کران پایین فشرده‌سازی بدون اتلاف (قضیه هافمن) و ظرفیت کانال C به‌عنوان بیشینه نرخ انتقال قابل اعتماد، که به منحنی معروف مصالحه پهنای باند و توان و حد شانون (-1.59 dB) می‌انجامد.',
      en: 'Chapter 6 establishes fundamental limits of compression and reliable communication: Shannon entropy and Huffman source coding, mutual information, discrete/continuous channel capacity, and the ultimate Shannon power limit of -1.59 dB.',
    },
    intuition: [
      {
        fa: 'اگر یک منبع احتمالات نامتوازن داشته باشد (مثلاً یک نماد ۵۰٪ رخ دهد)، آنتروپی آن کمتر از حالت یکنواخت است و کد هافمن طول کمتری به نمادهای پرتکرار می‌دهد.',
        en: 'Skewed source probabilities lower entropy H(X), enabling Huffman codes to assign shorter codewords to frequent symbols.',
      },
      {
        fa: 'حتی با پهنای باند بی‌نهایت (راندمان طیفی R/W → 0)، برای ارتباط بدون خطا حتماً باید Eb/N0 بالاتر از ln(2) ≈ -1.59 dB باشد.',
        en: 'Even with infinite bandwidth (R/W → 0), error-free communication is impossible below the Shannon limit Eb/N0 = ln(2) ≈ -1.59 dB.',
      },
    ],
    formulas: [
      {
        title: { fa: 'قضیه کدگذاری منبع شانون و هافمن', en: 'Source Coding Theorem' },
        latex: 'H(X) = -\\sum_{i} p_i \\log_2 p_i \\le \\bar{L} < H(X) + 1',
        explanation: {
          fa: 'میانگین طول کدواژه‌های بهینه همیشه بین آنتروپی و یک بیت بیشتر از آن قرار دارد.',
          en: 'Optimal prefix-free average codeword length is bounded tightly by source entropy H(X).',
        },
        equationRef: 'Proakis Eq. (6.3-10)',
      },
      {
        title: { fa: 'منحنی مصالحه پهنای باند-توان و حد شانون', en: 'Bandwidth-Power Efficiency Tradeoff' },
        latex: '\\frac{E_b}{N_0} > \\frac{2^{R/W} - 1}{R/W} \\xrightarrow{R/W \\to 0} \\ln 2 \\approx -1.59\\text{ dB}',
        explanation: {
          fa: 'مرز جداکننده ناحیه ممکن (Reliable) از ناحیه غیرممکن در طراحی سیستم‌های مخابراتی.',
          en: 'Separates the achievable reliable region from the impossible region in communication design.',
        },
        equationRef: 'Proakis §6.5-2',
      },
    ],
    signalChain: [
      {
        id: 'huffman-src',
        label: { fa: 'منبع و جدول کد هافمن', en: 'Source & Huffman Table' },
        role: 'tx',
        description: { fa: 'محاسبه آنتروپی، طول میانگین کدواژه و راندمان', en: 'Computes entropy H(X), average length & efficiency' },
        probeView: 'matrix',
      },
    ],
    labMode: 'ch06-information-theory',
    controls: [
      {
        type: 'range',
        key: 'p1',
        label: { fa: 'احتمال نماد اول P(S₁)', en: 'First Symbol Prob P(S₁)' },
        min: 0.25,
        max: 0.85,
        step: 0.05,
        defaultValue: 0.5,
      },
      {
        type: 'range',
        key: 'bscP',
        label: { fa: 'احتمال خطای کانال متقارن دودویی (p)', en: 'BSC Crossover Prob (p)' },
        min: 0,
        max: 0.5,
        step: 0.02,
        defaultValue: 0.08,
      },
    ],
    presets: [
      {
        id: 'skewed-source',
        title: { fa: 'منبع نامتوازن (راندمان بالای فشرده‌سازی)', en: 'Skewed Source Compression' },
        description: { fa: 'تخصیص کد تک‌بیتی به نماد پرتکرار و کاهش چشمگیر آنتروپی', en: 'Assigns 1-bit code to dominant symbol, reducing average length' },
        params: { p1: 0.75, bscP: 0.05 },
        highlightNodeId: 'huffman-src',
      },
    ],
  },
  {
    id: 'ch07',
    chapterNumber: 7,
    part: 2,
    title: {
      fa: 'کدهای بلوکی خطی و دیکدینگ سندرم',
      en: 'Linear Block Codes & Syndrome Decoding',
    },
    subtitle: {
      fa: 'ماتریس مولد G، ماتریس توازن H، کد همینگ (7,4)، تصمیم سخت/نرم و BCH/RS',
      en: 'Generator G, Parity-Check H, Hamming(7,4), Hard vs Soft Decoding',
    },
    reference: { chapter: 7, sections: '§7.1–7.13', pages: 'pp. 400–490' },
    overview: {
      fa: 'فصل هفتم جبر میدان‌های متناهی و کدهای بلوکی خطی (n, k) را بررسی می‌کند. در کد همینگ (7,4)، ضرب پیام ۴ بیتی در ماتریس مولد G یک کدواژه ۷ بیتی می‌سازد و در گیرنده، بردار سندرم s = r·Hᵀ دقیقاً مکان تک‌خطای رخ‌داده در کانال را شناسایی و اصلاح می‌کند.',
      en: 'Chapter 7 covers finite fields and linear block codes (n, k): generator and parity-check matrices, Hamming weight/distance, hard-decision syndrome decoding vs soft-decision ML decoding, cyclic codes, BCH, and Reed-Solomon codes.',
    },
    intuition: [
      {
        fa: 'برای هر کدواژه معتبر c، حاصل‌ضرب c·Hᵀ همیشه صفر است. وقتی تک‌خطایی در بیت iام رخ دهد، سندرم s دقیقاً برابر سطر iام ماتریس Hᵀ می‌شود و گیرنده با یک XOR ساده آن را اصلاح می‌کند.',
        en: 'Every valid codeword satisfies c·Hᵀ = 0. A single bit flip at position i produces a syndrome matching the i-th row of Hᵀ, pinpointing the exact error location.',
      },
      {
        fa: 'کدگذاری نرخ کد R = k/n را کمتر می‌کند (مصرف انرژی بیشتر در هر بیت کدشده)، اما به لطف فاصله همینگ d_min، در SNRهای متوسط و بالا بهره کدگذاری خالص مثبت می‌دهد.',
        en: 'Channel coding spends extra parity bits (rate R < 1) but achieves net coding gain at medium-to-high SNR thanks to minimum distance d_min.',
      },
    ],
    formulas: [
      {
        title: { fa: 'کدگذاری سیستماتیک و محاسبه سندرم', en: 'Systematic Encoding & Syndrome' },
        latex: '\\mathbf{c} = \\mathbf{u}\\mathbf{G}, \\quad \\mathbf{s} = \\mathbf{r}\\mathbf{H}^T = (\\mathbf{c} + \\mathbf{e})\\mathbf{H}^T = \\mathbf{e}\\mathbf{H}^T',
        explanation: {
          fa: 'سندرم تنها به بردار خطا e وابسته است و مستقل از پیام ارسالی می‌باشد.',
          en: 'The syndrome depends solely on the channel error pattern e, enabling error localization.',
        },
        equationRef: 'Proakis Eq. (7.2-10)',
      },
      {
        title: { fa: 'توانایی تصحیح خطا و کران همینگ', en: 'Error Correction Capability' },
        latex: 't = \\left\\lfloor \\frac{d_{\\min} - 1}{2} \\right\\rfloor, \\quad G_c \\approx 10\\log_{10}(R \\cdot d_{\\min})\\text{ dB}',
        explanation: {
          fa: 'در همینگ (7,4)، d_min = 3 است، بنابراین t = 1 خطا در هر بلوک کاملاً اصلاح می‌شود.',
          en: 'With d_min = 3, Hamming(7,4) guarantees t = 1 bit error correction per 7-bit block.',
        },
        equationRef: 'Proakis §7.5-1',
      },
    ],
    signalChain: [
      {
        id: 'encoder',
        label: { fa: 'کدگذار سیستماتیک همینگ', en: 'Hamming(7,4) Encoder' },
        role: 'tx',
        description: { fa: 'تبدیل ۴ بیت پیام به ۷ بیت کدواژه (۴ بیت داده + ۳ بیت توازن)', en: 'Encodes 4 message bits into 7-bit systematic codeword' },
        probeView: 'bits',
      },
      {
        id: 'channel-err',
        label: { fa: 'کانال با تزریق خطای انتخابی', en: 'Binary Channel Error' },
        role: 'channel',
        description: { fa: 'وارون‌شدن یکی از بیت‌های کدواژه در مسیر کانال', en: 'Flips selected bit index inside the 7-bit codeword' },
        probeView: 'bits',
      },
      {
        id: 'syndrome',
        label: { fa: 'دیکدر سندرم s = r·Hᵀ', en: 'Syndrome Error Corrector' },
        role: 'rx',
        description: { fa: 'تشخیص مکان خطا و بازیابی بدون خطای پیام ۴ بیتی', en: 'Identifies error bit via syndrome and recovers 4-bit message' },
        probeView: 'bits',
      },
    ],
    labMode: 'ch07-linear-block',
    controls: [
      {
        type: 'range',
        key: 'errorBit',
        label: { fa: 'تزریق خطا روی بیت شماره (۰=بدون خطا)', en: 'Inject Error at Bit # (0=None)' },
        min: 0,
        max: 7,
        step: 1,
        defaultValue: 3,
      },
      {
        type: 'toggle',
        key: 'b0',
        label: { fa: 'بیت پیام u₀', en: 'Message Bit u₀' },
        defaultValue: true,
      },
      {
        type: 'toggle',
        key: 'b1',
        label: { fa: 'بیت پیام u₁', en: 'Message Bit u₁' },
        defaultValue: false,
      },
      {
        type: 'toggle',
        key: 'b2',
        label: { fa: 'بیت پیام u₂', en: 'Message Bit u₂' },
        defaultValue: true,
      },
      {
        type: 'toggle',
        key: 'b3',
        label: { fa: 'بیت پیام u₃', en: 'Message Bit u₃' },
        defaultValue: true,
      },
    ],
    presets: [
      {
        id: 'correct-parity-err',
        title: { fa: 'تصحیح خطا روی بیت داده #2', en: 'Correct Bit #2 Data Error' },
        description: { fa: 'بیت ۲ در کانال معکوس می‌شود اما سندرم آن را دقیقاً برمی‌گرداند', en: 'Bit #2 flips in channel and syndrome decoder restores original word' },
        params: { errorBit: 2, b0: true, b1: false, b2: true, b3: true },
        highlightNodeId: 'syndrome',
      },
    ],
    monteCarloSimType: 'coded',
  },
  {
    id: 'ch08',
    chapterNumber: 8,
    part: 2,
    title: {
      fa: 'کدهای مبتنی بر ترلیس، ویتربی و گراف (LDPC/Turbo)',
      en: 'Trellis & Graph-Based Codes (Convolutional, Viterbi, Turbo, LDPC)',
    },
    subtitle: {
      fa: 'نمودار مشبک ترلیس، الگوریتم برنامه‌ریزی پویا ویتربی و کدگذاری ترلیس‌مدوله (TCM)',
      en: 'Trellis Diagrams, Viterbi Algorithm (ACS), BCJR & Tanner Graphs',
    },
    reference: { chapter: 8, sections: '§8.1–8.12', pages: 'pp. 491–596' },
    overview: {
      fa: 'برخلاف کدهای بلوکی مستقل، کدهای کانولوشنال حافظه‌دار هستند و وضعیت شیفت‌رجیستر آن‌ها در طول زمان یک نمودار مشبک (Trellis) می‌سازد. الگوریتم ویتربی در هر گره با عملیات جمع-مقایسه-انتخاب (ACS) محتمل‌ترین مسیر بازمانده را برای دیکدینگ تصمیم نرم پیدا می‌کند.',
      en: 'Chapter 8 covers convolutional encoders, tree/trellis state representations, Maximum-Likelihood sequence decoding via the Viterbi algorithm (Add-Compare-Select), iterative Turbo/BCJR decoding, and LDPC factor graphs.',
    },
    intuition: [
      {
        fa: 'به جای بررسی تمام 2^L مسیر ممکن، ویتربی در هر زمان فقط ۴ مسیر برتر (یکی برای هر حالت رجیستر) را نگه می‌دارد؛ همین ایده پیچیدگی را از نمایی به خطی کاهش می‌دهد.',
        en: 'Instead of searching 2^L paths, Viterbi retains only one survivor per trellis state at each step, cutting complexity from exponential to linear.',
      },
      {
        fa: 'دیکدینگ تصمیم نرم (Soft-Decision) به جای ۰ و ۱ خشک، مقدار پیوسته خروجی کانال را می‌بیند و حدود ۲ دسی‌بل بهره کدگذاری بیشتر نسبت به تصمیم سخت می‌دهد.',
        en: 'Soft-decision Viterbi uses unquantized channel likelihoods, gaining roughly 2 dB over hard-decision decoding.',
      },
    ],
    formulas: [
      {
        title: { fa: 'به‌روزرسانی متریک مسیر در الگوریتم ویتربی', en: 'Viterbi Path Metric (Soft Euclidean)' },
        latex: '\\Gamma_{t}(s\') = \\min_{s \\to s\'} \\left[ \\Gamma_{t-1}(s) + \\|\\mathbf{r}_t - \\mathbf{c}(s \\to s\')\\|^2 \\right]',
        explanation: {
          fa: 'کمینه‌سازی فاصله تجمعی مسیرها با عملیات Add-Compare-Select در هر گام زمانی.',
          en: 'Recursive Add-Compare-Select step minimizing accumulated squared Euclidean branch metrics.',
        },
        equationRef: 'Proakis §8.2-1',
      },
      {
        title: { fa: 'کران نرخ خطای کد کانولوشنال با فاصله آزاد', en: 'Convolutional Code Error Bound' },
        latex: 'P_b \\lesssim \\sum_{d=d_{\\text{free}}}^{\\infty} \\beta_d\\,Q\\left(\\sqrt{2 d R \\frac{E_b}{N_0}}\\right)',
        explanation: {
          fa: 'فاصله آزاد d_free=5 در کد (R=1/2, K=3) عامل اصلی افت سریع خطا است.',
          en: 'Free distance d_free = 5 governs the asymptotic coding gain of the R=1/2, K=3 code.',
        },
        equationRef: 'Proakis Eq. (8.2-26)',
      },
    ],
    signalChain: [
      {
        id: 'conv-enc',
        label: { fa: 'کدگذار کانولوشنال (K=3)', en: 'Conv(1/2, K=3) Encoder' },
        role: 'tx',
        description: { fa: 'تولید ۲ بیت خروجی با چندجمله‌ای‌های [111] و [101]', en: 'Generates rate-1/2 bits with g₁=[1,1,1], g₂=[1,0,1]' },
        probeView: 'bits',
      },
      {
        id: 'soft-channel',
        label: { fa: 'کانال نرم با خطای موضعی', en: 'Soft AWGN Channel' },
        role: 'channel',
        description: { fa: 'مقادیر نرم دریافتی با نویز در شاخه میانی', en: 'Soft channel samples with localized noise disturbance' },
        probeView: 'bits',
      },
      {
        id: 'viterbi',
        label: { fa: 'دیکدر ترلیس ویتربی', en: 'Viterbi Trellis Decoder' },
        role: 'rx',
        description: { fa: 'ردیابی مسیر بازمانده و پاک‌سازی خطای نرم', en: 'Traces survivor path to recover error-free bits' },
        probeView: 'bits',
      },
    ],
    labMode: 'ch08-trellis-viterbi',
    controls: [
      {
        type: 'select',
        key: 'inputPattern',
        label: { fa: 'الگوی بیت ورودی ترلیس', en: 'Trellis Input Bit Sequence' },
        options: [
          { value: '101100', label: { fa: '1 0 1 1 0 0 (بازگشت به حالت صفر)', en: '1 0 1 1 0 0 (Zero-terminated)' } },
          { value: '111000', label: { fa: '1 1 1 0 0 0 (پرش متوالی)', en: '1 1 1 0 0 0 (Burst ones)' } },
          { value: '010100', label: { fa: '0 1 0 1 0 0 (متناوب)', en: '0 1 0 1 0 0 (Alternating)' } },
        ],
        defaultValue: '101100',
      },
      {
        type: 'range',
        key: 'snrDb',
        label: { fa: 'نسبت Eb/N0', en: 'Eb/N0' },
        min: 0,
        max: 12,
        step: 0.5,
        unit: 'dB',
        defaultValue: 5,
      },
    ],
    presets: [
      {
        id: 'trellis-trace',
        title: { fa: 'ردیابی مسیر برنده در ترلیس ۴ حالته', en: 'Trace 4-State Survivor Path' },
        description: { fa: 'مشاهده تغییر حالت‌های 00→10→01→10→11→01→00 در الگوریتم ویتربی', en: 'Visualize exact state transitions along the green survivor path' },
        params: { inputPattern: '101100', snrDb: 6 },
        highlightNodeId: 'viterbi',
      },
    ],
    monteCarloSimType: 'coded',
  },
];
