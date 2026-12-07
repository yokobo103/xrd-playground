/* i18n: JA / EN language switch for XRD Playground.
   One dictionary (DICT below) holds every learner-facing string:
   keys are the Japanese source strings (or Japanese templates with
   {0}, {1}... placeholders for strings the scripts build), values
   are the English. window.T(jaString, ...values) returns the string
   in the current language; static page text is translated by
   walking the DOM and matching text nodes against the same
   dictionary. The choice persists in localStorage ('xrd-lang');
   Japanese is the default. The simulation code is untouched by
   language: only strings pass through here. */
(function () {
  'use strict';
  var DICT = {
 "XRD Playground｜結晶をさわる、ピークが変わる": "XRD Playground | Touch the crystal, change the peaks",
 "触って確かめるXRD入門": "A hands-on introduction to XRD",
 "結晶をさわる、": "Touch the crystal,",
 "ピークが変わる。": " change the peaks.",
 "XRDは、X線が強く届く角度を測る方法。": "XRD is a method that measures the angles at which X-rays arrive strongly.",
 "「そもそもピークって何なのか」という問いから、1つずつ確かめていこう。": "Starting from the question “what is a peak, really?”, let us check one thing at a time.",
 "この体験は、PCなど大きな画面がおすすめです": "This experience is best on a PC or other large screen",
 "確かめる": "Check",
 "触りながら、1つずつ確かめる": "Touch, and check one thing at a time",
 "大きな画面（メインモニター）が舞台。疑問は、触っているうちに1つずつ生まれてくる。生まれた場面には、上の点からいつでも戻れる。": "The large screen (the main monitor) is the stage. Questions arise one by one as you touch. You can always return to a scene that has arisen, from the dots above.",
 "いまの場面": "Current scene",
 "装置で測ってみる": "Measure with the instrument",
 "場面の記録": "Scene record",
 "深掘り": "Deep dive",
 "この環境では3Dを表示できませんでした。サブモニターの2Dの道具で、すべての問いを操作できます。": "3D could not be displayed in this environment. You can work with every question using the 2D tools on the sub monitor.",
 "最初に測ったチャート": "The chart measured first",
 "いま触っている所が対応づきます": "What you are touching now is linked to this chart",
 "コンソール：問いを選んで確かめる": "Console: choose a question and check",
 "進み具合": "Progress",
 "ピークってそもそもなんなん？": "What is a peak, really?",
 "ある角度って、どう決まってるん？": "How is a certain angle decided?",
 "なんで高さが違うん？ 消えるやつもあるし": "Why do the heights differ? Some vanish, too",
 "もう少し複雑ならどうなるん？": "What if it gets a little more complex?",
 "メインモニター": "Main monitor",
 "出力モニター": "Output monitor",
 "最初に測ったチャート。いまの場面で触っている角度やピークが、このチャートの上で対応づく": "The chart measured first. The angle or peak you are touching in the current scene corresponds on this chart",
 "手順": "Steps",
 "入力カラム": "Input column",
 "新しい問いが生まれた": "A new question has arisen",
 "次の問いへ →": "To the next question →",
 "答えを見る": "Show the answer",
 "答えを閉じる": "Hide the answer",
 "← 前のステップ": "← Previous step",
 "次へ：": "Next: ",
 "（たどった）": " (visited)",
 "このピークの角度って、どう決まってる？": "How is the angle of this peak decided?",
 "高さがバラバラなのは、なぜ？": "Why are the heights all different?",
 "消えてしまうピークもある。なぜ？": "Some peaks vanish entirely. Why?",
 "角度を決めるのは、結晶だけ？": "Is the crystal the only thing that decides the angle?",
 "X線で結晶をのぞいてみる": "Look inside a crystal with X-rays",
 "問い①：ピークってなに？": "Question 1: What is a peak?",
 "問い②：ピークの角度はどう決まる？": "Question 2: What decides a peak's angle?",
 "問い③：ピークの高さはどう決まる？": "Question 3: What decides a peak's height?",
 "ピークを消す原子": "The atom that erases a peak",
 "波長が変わればチャートも変わる": "Change the wavelength, and the chart changes",
 "問い①：ピークってなに？ ― 波は、面の積み重なりに当たる": "Question 1: What is a peak? — Waves strike the stack of planes",
 "問い②：ピークの角度はどう決まる？ ― 面同士の距離が変わると、ピークが動く": "Question 2: What decides a peak's angle? — Change the spacing between planes, and the peak moves",
 "ピークを消す原子 ― 中央に原子が入ると、打ち消し合う": "The atom that erases a peak — An atom in the centre cancels the waves out",
 "そもそも、X線は何を見ている？": "What do X-rays actually see?",
 "角度で重なりが変わる": "The overlap changes with the angle",
 "面が増えるとピークが大きくなる": "More planes, bigger peak",
 "面の間隔を変えるとピークが動く": "Change the plane spacing and the peak moves",
 "並びが乱れるとピークは消える": "Disorder makes peaks vanish",
 "角度は、面の間隔で決まる": "The angle is set by the plane spacing",
 "なんで高さが違うん？": "Why do the heights differ?",
 "消えるピークがあるのは、なぜ？": "Why do some peaks vanish?",
 "X線源を変えると、どうなる？": "What happens if you change the X-ray source?",
 "まず全体像": "First, the whole picture",
 "測る": "Measure",
 "出てくるチャートを見る": "Look at the chart that appears",
 "試料の中をのぞく": "Peek inside the sample",
 "装置の模式図（透過法・検出器が動くタイプ）": "Schematic of the instrument (transmission type, with a moving detector)",
 "検出器の動きはグラフと連動": "The detector's motion is linked to the graph",
 "反射法 ・ θ-θゴニオメーター（アーム連動・模式）": "Reflection geometry · θ–θ goniometer (linked arms, schematic)",
 "ドラッグで回転 ／ X線管をタップすると注記": "Drag to rotate / tap the X-ray tube for a note",
 "スキップ": "Skip",
 "ここが結晶の中の世界。面の積み重なりで、波がそろう": "This is the world inside the crystal. In the stack of planes, the waves line up",
 "X線は、ここで作る": "X-rays are made here",
 "電子を金属（銅）のターゲットにぶつけると、飛び出した電子の穴へ外側の電子が落ちる時に、決まった波長のX線が出る（特性X線 Cu Kα）。このページの波長 λ = 1.5406 Å は、その値です。": "When electrons strike a metal (copper) target, an electron from an outer shell falls into the hole left by an ejected electron, and an X-ray of a fixed wavelength is emitted (the characteristic X-ray, Cu Kα). The wavelength on this page, λ = 1.5406 Å, is that value.",
 "閉じる": "Close",
 "装置に戻る": "Back to the instrument",
 "試料を選ぶ": "Choose a sample",
 "塩（NaCl）": "Salt (NaCl)",
 "金属（体心の並び）": "Metal (body-centred arrangement)",
 "大きな結晶（大きいセル）": "A large crystal (large cell)",
 "測定スタート": "Start measurement",
 "パラメーターはいじらない。まずは「装置を動かすと、こういう図がまるごと出る」だけを体験する。": "Do not touch any parameters. First, just experience this: run the instrument, and a chart like this comes out whole.",
 "ノイズとモデルの話（くわしく）": "About the noise and the model (details)",
 "トレースの細かいバラつきは、光子を数える測定らしいノイズ（模式）。ピークの位置と高さは、このページの物理モデルそのもの。": "The fine jitter in the trace is noise like that of a real measurement counting photons (schematic). The peak positions and heights are this page's physics model itself.",
 "出てくるチャート": "The chart that appears",
 "走査した範囲だけ描かれる": "Only the scanned range is drawn",
 "答え：": "Answer: ",
 "いま出た図が、粉末XRDのパターン。横軸は検出器の角度 2θ、縦軸はその角度に届いたX線の強さです。どこでも同じように届くわけではなく、山（ピーク）が立つ角度にだけ、結晶からの強い散乱が集中している。なぜ山になるのか、なぜ何本もあるのか ― この先の場面で、1つずつ確かめていきます。": "The chart you just got is a powder XRD pattern. The horizontal axis is the detector angle 2θ; the vertical axis is the intensity of the X-rays that arrived at that angle. They do not arrive equally everywhere — strong scattering from the crystal is concentrated at the angles where mountains (peaks) stand. Why mountains? Why several of them? In the scenes ahead, we will check one by one.",
 "最初の問い：そもそもピークってなんなん？ →": "First question: what is a peak, really? →",
 "食塩。2種類の原子が、規則正しく交互に並んだ結晶。": "Table salt. A crystal in which two kinds of atoms are arranged regularly, in alternation.",
 "真ん中にも原子が入った並び方。鉄など金属に多いタイプ。": "An arrangement with atoms in the middle as well. A type common in metals such as iron.",
 "1つの単位（セル）が大きい結晶。面の組がたくさんある。": "A crystal whose single unit (cell) is large. It has many sets of planes.",
 "線源": "Source",
 "直進ビーム": "Straight-through beam",
 "試料": "Sample",
 "検出器": "Detector",
 "検出器の角度 2θ = {0}°": "Detector angle 2θ = {0}°",
 "相対強度": "Relative intensity",
 "検出器の角度 2θ（°）": "Detector angle 2θ (°)",
 "まだ測っていません": "Not measured yet",
 "「測定スタート」を押すと、検出器が角度を掃いて、パターンが育っていきます。": "Press “Start measurement”, and the detector sweeps through the angles and the pattern grows.",
 "もう一度測る": "Measure again",
 "測定中…": "Measuring…",
 "測り終わった。<strong>{0}</strong> のピークは <strong>{1} 本</strong>。この図が、このページでほどいていく題材です。": "Done measuring. <strong>{0}</strong> has <strong>{1}</strong> peaks. This chart is the material this page will take apart from here.",
 "測定中… 検出器は 2θ = <strong>{0}°</strong> を走査中": "Measuring… the detector is scanning 2θ = <strong>{0}°</strong>",
 "透過法のX線回折装置の模式図。試料を通り抜けたX線を、弧の上を動く検出器が角度ごとに受ける": "Schematic of a transmission X-ray diffractometer. A detector moving along an arc receives, angle by angle, the X-rays that passed through the sample",
 "検出器の走査に合わせて左から育っていく粉末XRDパターン": "A powder XRD pattern that grows from the left as the detector scans",
 "波がそろうとは、どういうことか": "What it means for waves to line up",
 "最初に戻す": "Reset",
 "結晶の中（舞台）": "Inside the crystal (the stage)",
 "面の積み重なりと波": "The stack of planes and the waves",
 "検出器の角度 2θ": "Detector angle 2θ",
 "波がそろう角度へ": "To the angle where the waves line up",
 "打ち消す角度へ": "To the angle where they cancel",
 "検出器に届いた波": "The waves that reached the detector",
 "2つの波と、その合計": "Two waves, and their sum",
 "ピークとは「届いた波どうしが強め合った角度」のこと。角度がずれると、下の面の波の遠回りが波長の整数倍から外れ、山と谷が混ざって消えていく。遠回りの区間には波長1つぶんの目盛りがあり、「何波長分か」を数えられる。": "A peak is “an angle where the arrived waves reinforced each other.” Move off that angle, and the detour of the wave from the lower plane drifts away from a whole number of wavelengths, so crests and troughs mix and fade. The detour stretch carries tick marks of one wavelength each, so you can count how many wavelengths it is.",
 "ピークとは、面で散乱した波どうしが強め合った角度のこと。等間隔に積み重なった面では、下の面の波の遠回りが全ペアで同じになり、遠回りが波長の整数倍になる角度でだけ、山と山が重なって大きくなる。それ以外の角度では山と谷が混ざって消えていく。だからピークは、そろう角度にだけ立つ。": "A peak is an angle where the waves scattered from the planes reinforced each other. In an evenly spaced stack of planes, the detour of the wave from the lower plane is the same for every pair, and only at angles where the detour is a whole number of wavelengths do crest and crest add up and grow. At other angles, crests and troughs mix and fade. So peaks stand only at angles where the waves line up.",
 "では、層が何枚も重なったら？ 並びが乱れたら？": "Now, what if many layers are stacked? What if the arrangement is disordered?",
 "重ねた層の数、面の間隔と、並びの乱れ": "The number of stacked layers, the plane spacing, and disorder",
 "面の間隔 d": "Plane spacing d",
 "狭い 2.5 Å": "Narrow: 2.5 Å",
 "広い 8 Å": "Wide: 8 Å",
 "間隔が広いほど、そろう角度は小さくなる。": "The wider the spacing, the smaller the angle at which the waves line up.",
 "層の数（重ねる層）": "Number of layers (stacked layers)",
 "少ない 2枚": "Few: 2",
 "多い 8枚": "Many: 8",
 "並びの乱れ": "Disorder of the arrangement",
 "等間隔": "Evenly spaced",
 "バラバラ": "Irregular",
 "乱れを上げると、面と面の間隔が1枚ごとにランダムにずれる。原子そのものは同じでも、「規則正しさ」が崩れる。": "Raise the disorder, and the spacing between planes shifts randomly from one plane to the next. The atoms themselves are the same, but the “regularity” falls apart.",
 "層ごとの波と、その合計": "The wave from each layer, and their sum",
 "いまの角度で、層の数だけ重なる": "At the current angle, one wave per layer adds up",
 "層が増えるほど、ピークは高く、細くなる。2枚だけなら、少しずれた角度でも波は半分ほど残る。でも何枚も重なると、そろう角度から少しでも外れた波は、どこかの層と山・谷がぶつかって消えてしまう。残るのは、きっちりそろう角度だけ。だから、重なった層の数がピークの鋭さを作っている。": "The more layers, the higher and narrower the peak. With only two, a wave slightly off the angle still survives at about half strength. But with many layers stacked, a wave even slightly off the aligned angle meets some layer's crest with a trough and disappears. Only the exactly aligned angle remains. So the number of stacked layers is what makes a peak sharp.",
 "並びが乱れると、ピークは消える。面の間隔がバラバラだと遠回りもバラバラになり、どの角度でも山と谷が混ざり合ってしまう。原子がそこにあるだけではダメで、規則正しく並んでいることがピークの条件。ピークは、結晶の「規則正しさ」そのものを見ている。": "When the arrangement is disordered, the peak disappears. If the plane spacings are irregular, the detours are irregular too, and at every angle crests and troughs mix. Atoms merely being there is not enough — being arranged regularly is the condition for a peak. A peak is looking at the crystal's “regularity” itself.",
 "次の問い：角度は、面の間隔で決まる →": "Next question: the angle is set by the plane spacing →",
 "2枚の平行な面で散乱するX線の波。面に沿ってサイン波を描き、遠回りには波長の目盛りを刻んだ図": "Waves of X-rays scattered by two parallel planes. Sine waves are drawn along the planes, and the detour is ticked in units of one wavelength",
 "検出器に届いた2つの波と、足し合わせた合計の波": "The two waves that reached the detector, and the summed wave",
 "重ねた層それぞれから届く波と、全部を足し合わせた合計の波。角度がそろうと合計が大きくなり、外れると打ち消し合う": "The waves arriving from each stacked layer, and the summed wave. When the angles line up the sum grows; off the angle they cancel",
 "上の面": "Upper plane",
 "下の面": "Lower plane",
 "入射X線": "Incoming X-ray",
 "検出器へ": "To the detector",
 "紫の遠回り = {0} 波長（目盛り1つ = 1波長）": "Purple detour = {0} wavelengths (1 tick = 1 wavelength)",
 "上の面の波": "Wave from the upper plane",
 "下の面の波": "Wave from the lower plane",
 "合計": "Sum",
 "山と山がそろった": "Crest and crest line up",
 "山と谷で打ち消し合った": "Crest and trough cancelled",
 "山がずれている": "The crests are shifted",
 "道のり差 <strong>{0} 波長</strong> ／ 合成波の振幅 <strong>{1}%</strong> ／ 検出される強さ <strong>{2}%</strong> ／ 層を <strong>{3} 枚</strong>重ねた結晶では、この角度の強さは <strong>{4}%</strong>（2枚のピークを100%として）": "Path difference <strong>{0} wavelengths</strong> / amplitude of the combined wave <strong>{1}%</strong> / detected intensity <strong>{2}%</strong> / in a crystal of <strong>{3} layers</strong>, the intensity at this angle is <strong>{4}%</strong> (taking the 2-layer peak as 100%)",
 "1枚目": "Layer 1",
 "{0}枚目": "Layer {0}",
 "{0} ／ 合計の強さ {1}%（2枚のピークを100%として）": "{0} / total intensity {1}% (taking the 2-layer peak as 100%)",
 "層 {0} 枚・乱れなし：そろう角度にだけ鋭いピークが立つ（下のチャートの紫の曲線）。ピークの高さは {1}（層2枚のときを1として）。": "{0} layers, no disorder: a sharp peak stands only at the angle where the waves line up (the purple curve in the chart below). The peak height is {1} (taking the 2-layer case as 1).",
 "層 {0} 枚・乱れ {1}%：いちばん高い所でも {2}（層2枚のときを1として）。そろう角度が定まらず、ピークがなだらかになる。": "{0} layers, disorder {1}%: even the highest point is only {2} (taking the 2-layer case as 1). The lining-up angle is no longer fixed, and the peak flattens.",
 "{0} 枚": "{0} layers",
 "いまの角度が金色の線、重ねた層の強さが紫の曲線です": "The gold line is the current angle; the purple curve is the strength of the stacked layers",
 "その角度の決まり方": "How that angle is decided",
 "面の組と、その間隔": "The set of planes, and its spacing",
 "面の組を選ぶ": "Choose a set of planes",
 "面の組を切り替えると、舞台の2枚と間隔が変わる。間隔は組ごとに決まっていて、触って変える量ではない。その組のピークは、その間隔で決まる場所に出る。面の間隔は、ここで初めて「読む量」として登場する。": "Switch the set of planes, and the two planes on stage and their spacing change. The spacing is fixed for each set — it is not something you adjust by touching. That set's peak appears where its spacing decides. The plane spacing appears here for the first time as a quantity to read.",
 "読み取り": "Readout",
 "間隔 → そろう角度": "Spacing → the angle where the waves line up",
 "下のチャートは、面の組6つのピークを並べたもの。どの組も、ピークが出るならここに出る。金色が、いま選んでいる面の組のピークで、そのピークの横位置が、その組の間隔を角度に翻訳したもの。": "The chart below lines up the peaks of all six sets of planes. Every set, if it has a peak, has it here. Gold is the peak of the set you are now choosing, and that peak's horizontal position is that set's spacing translated into an angle.",
 "ピークの位置は、そのピークを作る面の組の間隔 d で決まる。間隔が狭いほど、波がそろう角度は大きくなる。横軸の": "The position of a peak is set by the spacing d of the set of planes that makes it. The narrower the spacing, the larger the angle at which the waves line up. The horizontal axis,",
 "は検出器の角度そのものだから、チャートの横位置は、結晶の中の間隔を角度に翻訳したものだと言える。": ", is the detector angle itself, so a position on the chart is a spacing inside the crystal translated into an angle.",
 "次の問い：なんで高さが違うん？ →": "Next question: why do the heights differ? →",
 "単位格子の中の、選んだ面の組の平行な2枚と面間隔を示す図": "Inside the unit cell: two parallel planes of the chosen set, and their spacing",
 "({0}) の平行な2枚": "Two parallel ({0}) planes",
 "面間隔 d = {0} Å": "Plane spacing d = {0} Å",
 "<strong>({0})</strong> の間隔 d = <strong>{1} Å</strong> → 波がそろう角度 2θ = <strong>{2}</strong>。": "The spacing of <strong>({0})</strong>: d = <strong>{1} Å</strong> → the angle where the waves line up: 2θ = <strong>{2}</strong>.",
 "これは入口で測った結晶（a = 4 Å）での間隔そのもの。": "This is exactly the spacing in the crystal measured at the entrance (a = 4 Å).",
 "立方晶では (101) と (110) は面の向きが違っても間隔 d が同じになるので、ピークは同じ位置に重なる。": "In a cubic crystal, (101) and (110) differ in plane orientation but have the same spacing d, so their peaks overlap at the same position.",
 "紹介する面の組のピーク": "Peaks of the sets of planes",
 "面の組6つのピークを並べたチャート。どの組のピークもここに出て、選んでいる組は金色": "A chart lining up the peaks of the six sets of planes. Every set's peak appears here; the chosen set is gold",
 "面の組6つのピークを全部並べたもの。どの組も、ピークが出るならここに出ます。金色 ＝ 選んでいる組のピーク": "All six sets of planes, their peaks lined up. Every set, if it has a peak, has it here. Gold = the peak of the set you are choosing",
 "縦軸 最大 {0}": "Vertical axis max {0}",
 "まだ測っていません（計算上の形）": "Not measured yet (the calculated shape)",
 "強さの正体": "What the intensity really is",
 "原子と、電子の雲": "Atoms, and their electron clouds",
 "原子ごとの電子の多さ": "How many electrons each atom has",
 "舞台の原子をクリックすると、その原子の電子の多さが「大」と「小」で切り替わる（雲の大きさと色が変わる）。並びと間隔は固定のまま、電子の多さだけを原子ごとに変える実験。ピークの高さは、27個の原子が出す波の合計で決まる。": "Click an atom on stage to switch how many electrons it has between “large” and “small” (the size and colour of its cloud change). The arrangement and the spacing stay fixed; only the electron count of each atom changes. The peak heights are set by the sum of the waves from all 27 atoms.",
 "角の8個を「大」": "Make the 8 corners “large”",
 "中心だけ「大」": "Make only the centre “large”",
 "全部「大」": "Make all of them “large”",
 "高さの変化": "How the heights change",
 "X線が見るのは、原子核ではなく原子のまわりの電子の雲。電子が多い原子ほど強く散らす（補足の「そもそも、X線は原子の何を見ている？」につながる話）。": "What X-rays see is not the nucleus but the electron cloud around the atom. The more electrons an atom has, the more strongly it scatters (this connects to the supplement “What of the atom do X-rays see, in the first place?”).",
 "ピークの高さは、27個の原子それぞれが出す波の合計で決まる。1個の原子は、電子が多いほど強い波を出す。ただし合計は単純な足し算ではなく、面の組ごとに、原子の位置で波の山と谷がずれる。だから、中心の原子だけ電子を増やしても、増える組と減る組に分かれる。そして合計がちょうど打ち消し合うと、ピークは消える ― 次の場面の「消えるピーク」は、その特別な場合。": "A peak's height is set by the sum of the waves from each of the 27 atoms. A single atom sends out a stronger wave the more electrons it has. But the sum is not a simple addition: for each set of planes, the crests and troughs shift depending on the atoms' positions. So even if you give only the centre atom more electrons, the sets split into ones that grow and ones that shrink. And when the sum cancels exactly, the peak disappears — the “vanishing peak” in the next scene is that special case.",
 "次の問い：消えるピークがあるのは、なぜ？ →": "Next question: why do some peaks vanish? →",
 "ピークの高さ": "Peak heights",
 "ピークの高さのチャート。灰色の破線は、この場面の基準（全部の原子がそろった状態）の高さ": "A chart of peak heights. The grey dashed line is this scene's baseline height (all atoms uniform)",
 "灰色の破線は、この場面の基準（全部の原子がそろった状態）の高さ。今の高さと見比べられます": "The grey dashed line is this scene's baseline height (all atoms uniform). Compare it with the current heights",
 "全部の原子が「小」でそろっている（この場面の基準）。いまの高さは、27個の原子の波が、面の組ごとに強め合った結果。舞台の原子をクリックすると、その原子の電子の多さが「大」と「小」で切り替わる。": "All the atoms are uniformly “small” (this scene's baseline). The current heights are the result of the 27 atoms' waves reinforcing each other for each set of planes. Click an atom on stage to switch its electron count between “large” and “small”.",
 "<strong>({0})</strong> は、27個の波の合計がちょうど打ち消し合って、ピークが消えた ― 次の場面の「消えるピーク」と同じ仕組み。": "<strong>({0})</strong>: the sum of the 27 waves cancels exactly, and the peak has vanished — the same mechanism as the “vanishing peaks” in the next scene.",
 "全部の原子がそろって大きくなったので、ピーク全体の高さがそろって上がった。": "All the atoms grew together, so the heights of all the peaks rose together.",
 "全部の原子がそろって小さくなったので、ピーク全体の高さがそろって下がった。": "All the atoms shrank together, so the heights of all the peaks fell together.",
 "約{0}倍": "about {0}×",
 "({0}) は基準の {1} まで上がり": "({0}) rose to {1} of the baseline",
 "({0}) は {1} まで下がった": "({0}) fell to {1}",
 "電子の量を変えた原子の波が、面の組ごとに強め合ったり弱め合ったりして、{0}。": "The waves of the atoms whose electron count changed reinforced or weakened one another, set of planes by set of planes: {0}.",
 "高さの出入りが小さい組み合わせ。原子をもう何個か変えてみると、差が見えてくる。": "A combination with small height changes. Change a few more atoms, and the difference will show.",
 "位置は1つも動いていない。": "Not a single position has moved.",
 "大 {0}個 ・ 小 {1}個": "Large {0} · Small {1}",
 "、": ", ",
 "。": ". ",
 "消えるピークの理由": "Why peaks vanish",
 "中央の原子": "The centre atom",
 "中央の原子の入り具合": "How much the centre atom is in",
 "中央は空": "Centre empty",
 "中央にも原子": "Atom at the centre too",
 "中央に原子が入ると、消えるピークが出る。なぜ消えるのかは、下の波の図で確かめられる。": "When an atom enters the centre, vanishing peaks appear. The wave figure below lets you check why.",
 "なぜ消えるのか（波で見る）": "Why it vanishes (seen with waves)",
 "(100) の面の組の場合": "For the (100) set of planes",
 "下のチャートでは、消えたピークの位置に灰色の破線と「消」の目印が残る。位置は動かないのに、そのピークだけが消える。": "In the chart below, a grey dashed line and a “gone” marker remain at the position of the vanished peak. The position does not move, yet only that peak disappears.",
 "中央に原子が入ると、その原子からの波が増える。面の組によっては、その波が角の原子の波と半周期ずれて届く。(100) の組では、中央の原子はちょうど面と面の中間にいるため、遠回りが半波長ぶん変わり、山と谷が重なって打ち消し合う。だから原子が増えたのに、その組のピークだけが消える。(110) のような組ではずれが1波長ぶんになり、波はそろったまま残る。どのピークが消えるかのパターンが、中央に原子があるかどうかを教えてくれる。": "When an atom enters the centre, the waves from that atom are added. For some sets of planes, that wave arrives half a cycle shifted from the wave of the corner atoms. For the (100) set, the centre atom sits exactly midway between the planes, so the detour changes by half a wavelength, and crest meets trough and they cancel. That is why, even though an atom was added, only that set's peak disappears. For a set like (110), the shift is one full wavelength, and the wave survives, still lined up. The pattern of which peaks vanish tells you whether there is an atom at the centre.",
 "次の問い：X線源を変えると、どうなる？ →": "Next question: what happens if you change the X-ray source? →",
 "角の原子の波と中央の原子の波と、その合計。中央の原子が入ると半周期ずれて打ち消し合う": "The wave of the corner atoms, the wave of the centre atom, and their sum. When the centre atom enters, they shift by half a cycle and cancel",
 "角の原子の波": "Wave of the corner atoms",
 "中央の原子の波": "Wave of the centre atom",
 "足した波": "The summed wave",
 "山と谷が重なって、合計はゼロ": "Crest and trough overlap: the sum is zero",
 "中央は空。角の原子の波だけが届く": "The centre is empty. Only the wave of the corner atoms arrives",
 "中央の波が育つほど、合計は弱まる": "The more the centre wave grows, the weaker the sum",
 "中央にも原子が入った。<strong>(100) のピークが消えた</strong>（下のチャートの灰色の破線と「消」）。(110) など、ずれが1波長ぶんになる組は残っている。位置は動いていない。": "An atom has entered the centre too. <strong>The (100) peak has vanished</strong> (the grey dashed line and the “gone” marker in the chart below). Sets whose shift is one full wavelength, like (110), remain. The positions have not moved.",
 "中央に原子が入りかけている（{0}%）。(100) の波の合計が弱まり、ピークが下がっていく。": "An atom is partway into the centre ({0}%). The sum of the (100) waves weakens, and the peak sinks.",
 "中央は空。(100) のピークは通常どおり出る。中央に原子を入れていくと、どうなるか。": "The centre is empty. The (100) peak appears as usual. What happens as you put an atom into the centre?",
 "消えたピークの位置に目印が残ります": "A marker remains at the position of a vanished peak",
 "消": "gone",
 "発展：角度を決める、もう1つの側": "Extension: the other side that sets the angle",
 "装置の側（舞台）": "The instrument side (the stage)",
 "線源と、そろう角度": "The source, and the angle where the waves line up",
 "X線源（ターゲット）を選ぶ": "Choose the X-ray source (target)",
 "銅 Cu Kα": "Copper Cu Kα",
 "コバルト Co Kα": "Cobalt Co Kα",
 "モリブデン Mo Kα": "Molybdenum Mo Kα",
 "入口の装置で、X線管をタップしたときに出た話の続き。線源の金属が変わると、出てくるX線の波長が変わる。": "This continues the story from tapping the X-ray tube on the entrance instrument. Change the metal of the source, and the wavelength of the X-rays that come out changes.",
 "波長 λ を動かす": "Move the wavelength λ",
 "波長を連続で動かす実験。線源ボタンを押すと、スライダーがその波長に合う。λ が面の間隔の2倍を超えた組は、波がそろう角度そのものがなくなり、測れなくなる。": "An experiment in moving the wavelength continuously. Press a source button, and the slider matches that wavelength. For a set where λ exceeds twice the plane spacing, there is no angle at which the waves line up at all, and it cannot be measured.",
 "本当の装置では、波長は線源の金属（ターゲット）ごとに決まった固有の値で、スライダーのように連続的に動かすことはできません。このスライダーは、波長が変わると何が起きるかを確かめるための、学び用の仕掛けです。": "On a real instrument, the wavelength is a fixed value characteristic of the source metal (target); it cannot be moved continuously like a slider. This slider is a learning device for checking what happens when the wavelength changes.",
 "波長 → そろう角度": "Wavelength → the angle where the waves line up",
 "下のチャートは、入口で測った金属（体心の並び）のパターンを、いまの波長で計算し直したもの。結晶は変えていないのに、ピーク全体が動く。": "The chart below is the pattern of the metal (body-centred arrangement) measured at the entrance, recalculated at the current wavelength. The crystal has not changed, yet the whole pattern of peaks moves.",
 "ピークの角度は、結晶の面の間隔だけで決まるのではない。波がそろう条件は「遠回りが波長の整数倍」だから、使うX線の波長が変われば、そろう角度も変わる。波長が長い線源ではピークは高角度側へ、短い線源では低角度側へ寄る。角度を決めているのは、結晶と線源の両方。だから測定の記録には、試料だけでなく線源（波長）も書く。": "A peak's angle is not set by the crystal's plane spacing alone. The condition for the waves to line up is “the detour is a whole number of wavelengths,” so if the wavelength of the X-rays you use changes, the angle where they line up changes too. With a longer-wavelength source the peaks shift to higher angles; with a shorter one, to lower angles. The angle is decided by both the crystal and the source. That is why a measurement record lists not only the sample but also the source (wavelength).",
 "深掘り：もっと触る・実務の話 →": "Deep dive: more to touch, and practical matters →",
 "結晶は同じ。波長だけが違います": "The crystal is the same. Only the wavelength differs",
 "波長 λ = <strong>{0} Å</strong>（自分で合わせた波長）。": "Wavelength λ = <strong>{0} Å</strong> (a wavelength you set yourself).",
 "<strong>{0}</strong>（波長 λ = <strong>{1} Å</strong>）。": "<strong>{0}</strong> (wavelength λ = <strong>{1} Å</strong>).",
 "ピークは <strong>{0} 本</strong>、最初のピークは <strong>{1}</strong>": "There are <strong>{0}</strong> peaks; the first peak is at <strong>{1}</strong>",
 "。これが入口で測ったときの線源。": ". This is the source used for the measurement at the entrance.",
 "。銅のとき（{0}）と比べて、全体が{1}側へ動いた。結晶は変えていない。": ". Compared with copper ({0}), the whole pattern moved to {1} angles. The crystal has not changed.",
 "高角度": "higher",
 "低角度": "lower",
 "このチャートで見られる範囲は、2θ が <strong>{0}° から {1}°</strong> まで。": "The range visible in this chart is 2θ from <strong>{0}° to {1}°</strong>.",
 "<strong>{0} 本</strong>は、λ が面の間隔の2倍を超えて、反射そのものが起きない": "<strong>{0}</strong> of them have λ exceeding twice the plane spacing, so no reflection occurs at all",
 "<strong>{0} 本</strong>は、反射はするけれど、そろう角度が {1}° を超えた": "<strong>{0}</strong> of them do reflect, but the angle where the waves line up exceeds {1}°",
 "<strong>{0} 本</strong>は、そろう角度が {1}° より小さい": "<strong>{0}</strong> of them have their lining-up angle below {1}°",
 "銅のとき見えていた <strong>{0} 本</strong>のピークのうち、<strong>{1} 本</strong>が測定範囲外になった。{2}。": "Of the <strong>{0}</strong> peaks visible with copper, <strong>{1}</strong> are now outside the measurement range. {2}.",
 "銅のとき見えていた {0} 本のうち、{1} 本が測定範囲外": "Of the {0} peaks seen with copper, {1} are outside the measurement range",
 "測定範囲外": "outside range",
 "補足": "Supplements",
 "先に知っておくと助かる基本": "Basics that help to know first",
 "ここは、進行とは別の参考情報の置き場。畳んであるので、気になったときに開いて読めます。": "This is a place for reference information, separate from the main flow. It is folded up, so open it when something catches your interest.",
 "そもそも「2θ」って何の角度？": "First of all: what angle is “2θ”?",
 "2θ は、入ってきたX線と、散乱されたX線のなす角度": "2θ is the angle between the incoming X-ray and the scattered X-ray",
 "。装置が測って、グラフの横軸になるのはこの 2θ の方です。一方、ブラッグの式 2d sin θ = λ の θ は、X線と結晶の面のなす角度で、2θ のちょうど半分。式の θ とグラフの 2θ が別物なのは、このためです。": ". The instrument measures this 2θ, and it is the horizontal axis of the graph. The θ in Bragg's equation 2d sin θ = λ, on the other hand, is the angle between the X-ray and the crystal plane — exactly half of 2θ. That is why the θ in the equation and the 2θ on the graph are different things.",
 "散乱X線（検出器へ）": "Scattered X-ray (to the detector)",
 "直進方向": "Straight-through direction",
 "結晶の面": "Crystal plane",
 "2θとθの関係を示す模式図": "Schematic showing the relation between 2θ and θ",
 "ここから、よくあるブラッグの図につながる": "From here, to the familiar Bragg diagram",
 "紫の2区間が、下の面の波の「遠回り」": "The two purple stretches are the “detour” of the wave from the lower plane",
 "舞台は、平行な面が間隔": "The stage is a crystal of parallel planes stacked with spacing",
 "で積み重なった結晶": "apart",
 "上の面で散乱した波と、1つ下の面で散乱した波を比べる": "Compare the wave scattered at the upper plane with the wave scattered at the plane one below",
 "下の面の波は、行きと帰りで少し遠回りする（図の紫）。遠回りの合計は": "The wave from the lower plane takes a small detour on the way in and out (purple in the figure). The total detour is",
 "この遠回りが波長 λ の整数倍（nλ）にちょうど等しいとき、山と山が重なって強くなる →": "When this detour is exactly a whole number of wavelengths λ (nλ), crest adds to crest and it grows strong →",
 "（ブラッグの式）": "(Bragg's equation)",
 "角度が少しずれると、何百枚もの面の波が山と谷で混ざって消える。だからピークは特定の角度にだけ立つ": "Shift the angle a little, and the waves from hundreds of planes mix crests and troughs and fade. So peaks stand only at particular angles",
 "問い①で「道のり差 ○波長」と見ていたのは、この遠回りのことです。この入口の計算も、鏡のような反射を仮定せず、入射と散乱の両方の道のりから波のずれを出しています。": "What you saw in Question 1 as “path difference: N wavelengths” is this detour. The calculation at this entrance does not assume mirror-like reflection either; it works out the wave shift from the path lengths of both the incoming and the scattered rays.",
 "ブラッグの図：隣り合う面で散乱した波の道のり差": "The Bragg diagram: the path difference of waves scattered by neighbouring planes",
 "そもそも、X線は原子の何を見ている？": "What of the atom do X-rays see, in the first place?",
 "X線を散らすのは、原子核ではなく、原子のまわりに広がる": "What scatters X-rays is not the nucleus, but the",
 "電子の雲": "electron cloud",
 "です。核は重すぎて、X線にはほぼ応答しません。だから、電子が多い原子ほど強く散らし、電子が1個しかない水素はほとんど見えません。": "that spreads around the atom. The nucleus is too heavy to respond to X-rays, so it barely reacts. The more electrons an atom has, the more strongly it scatters, and hydrogen, with only one electron, is almost invisible.",
 "電子が少ない原子 ＝ 弱く散らす": "An atom with few electrons = scatters weakly",
 "電子が多い原子 ＝ 強く散らす": "An atom with many electrons = scatters strongly",
 "電子の少ない原子と多い原子の模式図": "Schematic of an atom with few electrons and one with many",
 "このページで描く原子の丸は、この電子の雲の模式図です。発展の場面の「中央の原子の入り具合」も、そこにどれだけ電子があるかの話として読めます。": "The circles drawn as atoms on this page are schematics of this electron cloud. The “how much the centre atom is in” in the extension scene can also be read as a story of how many electrons are there.",
 "おまけ：(100)・(101)って、どう読む？": "Bonus: how do you read (100) and (101)?",
 "1個の単位格子を拡大。代表の1枚を、同じ番号で表示。": "One unit cell, enlarged. A representative plane is shown with the same numbers.",
 "3つの数字は": "The three numbers are in the order of the",
 "x・y・z 軸の順番": "x, y and z axes",
 "。軸をどこで切るかの「逆数」で表します。0 は、その軸と平行という意味。": ". They are written as the “reciprocals” of where the plane cuts each axis. 0 means parallel to that axis.",
 "まずは": "For now, just compare with the figure:",
 "1 = 一辺のところで切る、0 = 平行、2 = 一辺の半分で切る": "1 = cuts at one edge length, 0 = parallel, 2 = cuts at half an edge",
 "と、図を見比べればOK。": " — that is enough to start.",
 "ここで表示する正の指数では、代表面は hx + ky + lz = 1（座標は単位格子の一辺を1とする）。原点を通る面は平行移動して読みます。": "For the positive indices shown here, the representative plane is hx + ky + lz = 1 (coordinates take one edge of the unit cell as 1). A plane through the origin is read after shifting it parallel.",
 "IUCr / Miller指数": "IUCr / Miller indices",
 "単位格子と、x・y・z軸を切る位置を示す面": "A unit cell and a plane, showing where it cuts the x, y and z axes",
 "これは、いろいろな向きの結晶を含む「粉末」のグラフ。": "This is the graph of a “powder,” which contains crystals in many orientations.",
 "左はその中の結晶を拡大した説明図。測定では、各面で波がそろう向きの結晶からの信号が集まります。向きが違っても面間隔が同じなら、同じ角度に重なります。立方晶の (101) と (110) を選び比べてみよう。": "The figure on the left enlarges one of the crystals in it. In a measurement, signals gather from crystals in the orientation where the waves line up at each plane. Even if the orientation differs, if the plane spacing is the same, they land on the same angle. Try choosing and comparing (101) and (110) of a cubic crystal.",
 "同じ向きでも2波長、3波長ぶんの道のり差でそろう高次の反射があります。(200) は (100) の2次に対応し、d = a/2 の面で1次の条件として表せます。その面に原子が載らない場合もあります。": "At the same orientation, there are also higher-order reflections that line up with path differences of two or three wavelengths. (200) corresponds to the second order of (100), and can be written as the first-order condition for planes with d = a/2. There are cases where no atoms lie on those planes.",
 "ピークの組み合わせは、物質の指紋": "The combination of peaks is a substance's fingerprint",
 "結晶が複雑になるほど面の組が増えて、ピークは増え、重なり、消えるものも出る。裏返すと ―": "The more complex the crystal, the more sets of planes, and the more peaks — they multiply, overlap, and some vanish. Turn it around —",
 "ピークの本数・位置・消え方の組み合わせが、その物質だけの指紋になる": "the combination of the number, positions and vanishing pattern of the peaks becomes a fingerprint unique to that substance",
 "。だから未知の粉末のパターンを既知のパターンと照合すれば、物質を同定できる。それが粉末XRDの、実務での役割です。": ". So by matching an unknown powder's pattern against known patterns, you can identify the substance. That is the practical role of powder XRD.",
 "透過法と反射法、2θはどの角？": "Transmission and reflection: which angle is 2θ?",
 "測り方には大きく2つの配置があります。でも": "There are broadly two measurement geometries. But",
 "2θ の定義はどちらも同じで、入射ビームと回折ビームのなす角度": "the definition of 2θ is the same in both: the angle between the incoming beam and the diffracted beam",
 "。違うのは、試料と検出器の置き方です。": ". What differs is how the sample and the detector are placed.",
 "反射法（平板試料）": "Reflection (flat-plate sample)",
 "試料（平板）": "Sample (flat plate)",
 "透過法（キャピラリーなど）": "Transmission (capillary, etc.)",
 "検出器（リング）": "Detector (ring)",
 "反射法": "Reflection",
 "：平板の試料にX線を当て、線源と同じ側で受ける。ピークに寄与するのは、試料の表面と平行な面。線源と検出器は試料を中心に対称に動き、試料が θ 傾くとき検出器は 2θ の位置に来る。平板に載せて手軽に測れるため広く普及し、品質管理の現場でも定番の配置。": ": X-rays strike a flat-plate sample, and are received on the same side as the source. The planes that contribute to a peak are those parallel to the sample surface. The source and detector move symmetrically around the sample, and when the sample tilts by θ, the detector comes to the 2θ position. It is easy to measure with the sample on a flat plate, so it is widely used, and is a standard geometry in quality-control work too.",
 "透過法": "Transmission",
 "：X線に試料を通り抜けさせ、後ろの検出器で受ける。回折したX線は入射ビームを軸とする円錐（コーン）状に広がる。2次元検出器にはリングとして写り、検出器を動かして走査するタイプでは、そのコーンを横切りながら角度ごとの強さを拾っていく。2θ は、直進してきたビームの中心から測った角度。試料がごく少量でも測れ、結晶の向きの偏り（配向）の影響も受けにくい。キャピラリーやウェルプレートで多検体を測る形もあり、研究開発の結晶多形スクリーニングなどでは、こちらが主流の現場も多い。": ": the X-rays pass through the sample and are received by a detector behind it. The diffracted X-rays spread in a cone around the incoming beam. On a 2D detector they appear as rings; in the type that scans by moving the detector, the intensity at each angle is picked up while crossing that cone. 2θ is the angle measured from the centre of the beam that came straight through. Even a very small amount of sample can be measured, and the measurement is less affected by preferred orientation of the crystals. There are also forms that measure many samples in capillaries or well plates, and in fields such as crystal polymorph screening in R&D, this is often the mainstream geometry.",
 "反射法と透過法の配置の模式図": "Schematic of the reflection and transmission geometries",
 "実務編：ピークの強さが合わない？ — 配向性": "Practical notes: the peak intensities do not match? — Preferred orientation",
 "このページのモデルは、粉末の結晶の向きが": "The model on this page assumes that the orientations of the crystals in the powder are",
 "バラバラ（ランダム）": "scattered (random)",
 "という前提です。実務では、この前提が崩れることがあります。": ". In practice, this assumption can break down.",
 "向きがバラバラ（教材の前提）": "Orientations scattered (the teaching assumption)",
 "向きが揃った（配向）": "Orientations aligned (preferred orientation)",
 "針状や板状の結晶は、平板に載せると寝て向きが揃います（": "Needle- and plate-shaped crystals lie down on a flat plate and their orientations align (",
 "配向": "preferred orientation",
 "）。反射法でピークに寄与するのは試料表面と平行な面だけなので、揃った面のピークだけが異常に強く、ほかが弱くなる。": "). In reflection geometry, only planes parallel to the sample surface contribute to peaks, so only the peaks of the aligned planes become abnormally strong, and the others weaken.",
 "ピークの位置は合っているのに、強さの並びが参照パターンと合わない": "The peak positions match, but the pattern of intensities does not match the reference pattern",
 "——実務ではそういう困り方をします。": " — that is the kind of trouble you meet in practice.",
 "対策は、粉砕して結晶の形を崩す、試料を回しながら測る、そしてキャピラリー透過法で測ること。前の「透過法」が配向の影響を受けにくいと言ったのは、このためです。強さの比をそのまま結晶形の判定に使うときは、まず配向を疑うのが実務の勘どころです。": "The remedies are to grind the sample to break up the crystal shapes, to measure while rotating the sample, and to measure by transmission through a capillary. This is why transmission was said to be less affected by preferred orientation. When you use intensity ratios as they are to judge crystal forms, suspect preferred orientation first — that is the practical knack.",
 "結晶の向きがバラバラな粉末と、揃ってしまった粉末の模式図": "Schematic of a powder with scattered crystal orientations, and one whose orientations have aligned",
 "この入口のモデルと出典": "The model at this entrance, and its sources",
 "波の干渉だけに注目した、等間隔の点散乱体1列（1・2・16個）の遠方場モデル。原子間隔4 Å、波長1.5406 Å。等振幅・弾性散乱を仮定し、偏光と原子散乱因子の角度依存は省略。これは結晶全体の粉末パターンではありません。": "A far-field model of a single row of equally spaced point scatterers (1, 2 or 16 of them), focusing only on wave interference. Atomic spacing 4 Å, wavelength 1.5406 Å. Equal amplitudes and elastic scattering are assumed; polarisation and the angular dependence of atomic scattering factors are omitted. This is not a powder pattern of a whole crystal.",
 "原子を増やすと図の表示倍率を変えますが、実際の原子間隔は一定です。遠方の検出器は模式的に近く描いています。波の再生は説明用の低速表示で、X線を実際の速さで描いていません。測定強度は時間平均した値です。": "When atoms are added, the figure's display scale changes, but the actual atomic spacing stays constant. The distant detector is drawn schematically close. The wave playback is a slowed-down explanatory display; X-rays are not drawn at their real speed. The measured intensity is a time-averaged value.",
 "計算：各原子の位置 r に対し、位相 = 2π(k入 − k出)・r / λ。各波の複素振幅を足して、その絶対値の二乗を強度とします。比較のため N² で規格化。": "Calculation: for each atom at position r, phase = 2π(k_in − k_out)·r / λ. The complex amplitudes of the waves are added, and the square of the absolute value is taken as the intensity. Normalised by N² for comparison.",
 "IUCr / 波の足し合わせとブラッグの説明": "IUCr / Adding waves, and the Bragg explanation",
 "モデルの範囲・式・出典": "Scope of the model, equations, and sources",
 "同じ種類の原子からなる理想的な立方晶の粉末を想定。格子定数 a は単位格子の一辺、結晶子サイズ L は規則正しい並びが続く長さです。粒子全体の大きさとは限りません。図の原子数は模式的です。": "We assume an ideal cubic powder made of one kind of atom. The lattice constant a is one edge of the unit cell, and the crystallite size L is the length over which the regular arrangement continues. It is not necessarily the size of the whole particle. The numbers of atoms in the figures are schematic.",
 "ピーク位置：d = a / √(h²+k²+l²)、2d sin θ = λ。波長 λ = 1.5406 Å 固定。グラフは 2θ（入射方向と散乱方向のなす角）。面の番号 (hkl) は原子面の向きを区別する名前です。": "Peak positions: d = a / √(h²+k²+l²), 2d sin θ = λ. The wavelength λ = 1.5406 Å is fixed. The graph shows 2θ (the angle between the incoming and scattered directions). The plane numbers (hkl) are names that distinguish the orientations of atomic planes.",
 "強度：F = 1 + t exp[πi(h+k+l)]、面積 ∝ 多重度 × |F|²/(1+t)²。t = 0 は角だけ、t = 1 は同じ原子が体心にもある格子。中間値は体心位置の平均占有率で、散漫散乱は省略。比較のため総散乱能で規格化し、原子散乱因子の角度依存・Lorentz偏光因子・吸収・熱振動は省略しています。実物の強度比を再現する解析ツールではありません。": "Intensity: F = 1 + t exp[πi(h+k+l)], area ∝ multiplicity × |F|²/(1+t)². t = 0 is corners only; t = 1 is a lattice with the same atom at the body centre too. Intermediate values are the average occupancy of the body-centre position, and diffuse scattering is omitted. Normalised by the total scattering power for comparison; the angular dependence of atomic scattering factors, the Lorentz–polarisation factor, absorption and thermal vibration are omitted. This is not an analysis tool that reproduces real intensity ratios.",
 "幅：Scherrer式 β = 0.9λ/(L cos θ) を用い、装置幅 0.12° と二乗和で合成。β は 2θ の半値幅。線形は面積一定のGaussian近似。サイズ以外のひずみ・欠陥も実測ピークを広げます。下段の波は仕組みを伝える模式図で、時間変化する測定信号ではありません。": "Width: the Scherrer equation β = 0.9λ/(L cos θ) is used, combined with an instrumental width of 0.12° by sum of squares. β is the FWHM in 2θ. The line shape is a Gaussian approximation of constant area. Strain and defects other than size also broaden real peaks. The waves in the lower part are schematics conveying the mechanism, not time-varying measurement signals.",
 "実験1の波の一致度は、(100)方向の8枚の面に対する波の和から計算。実験3は8枚と24枚の面を比較する説明図で、上のnm値の直接描画ではありません。": "The wave agreement in Experiment 1 is calculated from the sum of waves over 8 planes in the (100) direction. Experiment 3 is an explanatory figure comparing 8 and 24 planes; it is not a direct drawing of the nm values above.",
 "出典：": "Sources: ",
 "IUCr / Braggの法則": "IUCr / Bragg's law",
 "IUCr / 構造因子入門": "IUCr / Introduction to structure factors",
 "IUCr / 結晶子サイズとピーク幅": "IUCr / Crystallite size and peak width",
 "結晶を見る。波を重ねる。ピークを読む。": "See the crystal. Add the waves. Read the peaks.",
 "もっと触る・実務の話": "More to touch, and practical matters",
 "ここまでの場面で使った仕組みを、別の角度から触る実験と、実務寄りの解説の置き場。まずは下の実験で「間隔・並び・サイズ」を1つずつ変えてみよう。": "A place for experiments that touch the mechanisms used in the scenes so far from another angle, and for more practical explanations. First, in the experiment below, try changing “spacing, arrangement, size” one at a time.",
 "深掘りの実験を選ぶ": "Choose a deep-dive experiment",
 "実験 A": "Experiment A",
 "間隔 → 角度": "Spacing → angle",
 "実験 B": "Experiment B",
 "並び → 消える": "Arrangement → vanishing",
 "実験 C": "Experiment C",
 "サイズ → 幅": "Size → width",
 "この実験を戻す": "Reset this experiment",
 "結晶の中": "Inside the crystal",
 "単純立方格子・断面の模式図": "Simple cubic lattice, cross-section schematic",
 "X線の届き方": "How the X-rays arrive",
 "粉末XRDのモデル": "A powder XRD model",
 "いま": "Now",
 "実験のはじめ": "Start of the experiment",
 "なぜ変わる？": "Why does it change?",
 "まず予想してみよう": "First, make a prediction",
 "予想を選んでも、そのままつまみを動かしてもOK。": "You may pick a prediction, or just move the knob as you are.",
 "つまみを右へ動かして、最初のピークを追ってみよう。": "Move the knob to the right, and follow the first peak.",
 "最後に、初めての問題": "Finally, a first problem",
 "測ったピークが全部、少し右へ動いた。": "All the measured peaks moved a little to the right.",
 "結晶の中で何が起きた？": "What happened inside the crystal?",
 "原子の間隔が狭くなった": "The spacing between atoms narrowed",
 "結晶子が小さくなった": "The crystallites became smaller",
 "中央に原子が増えた": "More atoms entered the centre",
 "X線の波長は同じ、立方晶の格子が一様に変わったとします。": "Assume the X-ray wavelength is the same, and the cubic lattice changed uniformly.",
 "実験に戻って確かめる": "Go back to the experiments and check",
 "並び・結晶子サイズの話": "About arrangement and crystallite size",
 "結晶子サイズ L": "Crystallite size L",
 "消えたピークの位置にも選択目印を残します。下の立方体の図は局所的な原子配置を拡大したもので、結晶子全体の大きさは表していません。": "A selection marker is left at the position of a vanished peak, too. The cube figure below enlarges a local atomic arrangement; it does not show the size of the whole crystallite.",
 "ピークの正体": "What a peak really is",
 "ピークの正体は、面の組": "A peak is a set of planes",
 "条件を戻す": "Reset the conditions",
 "同じ結晶格子の中": "Inside the same crystal lattice",
 "単純立方・2 × 2 × 2 単位格子": "Simple cubic, 2 × 2 × 2 unit cells",
 "色の面が選択中の面。短い太線は、その2枚の間隔 d。番号を変えても、原子は同じ位置にある。": "The coloured plane is the selected one. The short thick line is the spacing d between those two planes. Change the numbers, and the atoms stay in the same positions.",
 "下のチャートと対応づく": "Linked to the chart below",
 "箱の大きさ（単位格子の一辺 a）": "Size of the box (one edge of the unit cell, a)",
 "面を選び直すだけなら結晶は変わらない。このつまみでは、結晶そのものを一様に伸び縮みさせる。": "Just choosing a plane again does not change the crystal. This knob stretches or shrinks the crystal itself, uniformly.",
 "ピーク1本ずつに「作った面の組」がある。だからピークを指せば、結晶の中の面を指せる。そして、最初のチャートにピークが何本もあった理由もこれだ ― 結晶の中には向きも間隔も違う面の組がたくさんあり、組の数だけピークが立つ。「なんでいっぱいあるのか」の答えは、面の組がたくさんあるから。面の組につける名前が (100) や (110) ― 名札は、実物を見たあとで初めて意味を持つ。": "Each peak has a “set of planes that made it.” So if you point at a peak, you can point at a set of planes inside the crystal. And this is also why the first chart had so many peaks — inside a crystal there are many sets of planes with different orientations and spacings, and a peak stands for each set. The answer to “why are there so many?” is: because there are many sets of planes. The names given to the sets are (100), (110) and so on — the name tags gain meaning only after you have seen the real thing.",
 "面を選ぶ": "Choose a plane",
 "選んだピークに対応する2枚の平行な面を示す結晶格子の立体図": "A 3D view of a crystal lattice showing the two parallel planes that correspond to the chosen peak",
 "操作に応じて変化する結晶の模式図": "Schematic of a crystal that changes with your operations",
 "散乱角2θと相対強度の回折パターン": "Diffraction pattern of scattering angle 2θ and relative intensity",
 "散乱した波の重なりの模式図": "Schematic of the overlap of scattered waves",
 "実験 A / まず1組の面だけ": "Experiment A / First, just one set of planes",
 "面の間隔を広げると、波がそろう角度はどう変わる？": "If you widen the plane spacing, how does the angle where the waves line up change?",
 "遠回りが増える。\nだから、浅い角度でそろう。": "The detour grows.\nSo they line up at a shallower angle.",
 "左へ動く": "It moves left",
 "右へ動く": "It moves right",
 "位置は変わらない": "The position does not change",
 "間隔が広いほど、同じ波長ぶんの道のり差になる角度は小さくなります。ピークは左へ。": "The wider the spacing, the smaller the angle at which the path difference is the same number of wavelengths. The peak goes left.",
 "次は「並び」を変える →": "Next, change the “arrangement” →",
 "実験 B / 中央にも原子を置く": "Experiment B / Putting an atom at the centre too",
 "すき間の中央に同じ原子を置くと、何が起きる？": "If you put the same atom in the middle of the gap, what happens?",
 "原子を足したのに、\n波が打ち消し合う。": "You added an atom,\nand yet the waves cancel.",
 "全部のピークが高くなる": "All the peaks grow taller",
 "一部のピークが消える": "Some of the peaks vanish",
 "全部のピークが右へ動く": "All the peaks move right",
 "(100)では中央の原子の波が半周期ずれ、打ち消し合います。(110)では同じ位相なので残ります。（(100)・(110) は面の組の名前で、最後の場面で正体と出会います）": "For (100), the centre atom's wave is shifted by half a cycle and they cancel. For (110), the phase is the same, so it remains. ((100) and (110) are names of sets of planes; you will meet what they really are in the last scene.)",
 "次は「サイズ」を変える →": "Next, change the “size” →",
 "実験 C / 並びが続く長さを変える": "Experiment C / Changing the length the arrangement continues",
 "規則正しい並びが短くなると、ピークはどうなる？": "If the regular arrangement becomes shorter, what happens to the peak?",
 "短い並びほど、\n角度の選り好みが弱くなる。": "The shorter the arrangement,\nthe weaker its pickiness about angles.",
 "ピークが細くなる": "The peak becomes narrower",
 "中心が右へずれる": "The centre shifts right",
 "ピークが広がる": "The peak widens",
 "長い並びでは少しの角度ずれが大きな波のずれになります。短い並びは多少ずれても強め合い、広いピークになります。": "In a long arrangement, a small shift of angle becomes a large shift of the waves. A short arrangement still reinforces even when somewhat shifted, making a wide peak.",
 "最後の1問へ →": "To the final question →",
 "その予想で合っています。": "That prediction is right.",
 "動かして、予想と比べてみよう。": "Move it, and compare with your prediction.",
 "格子の一辺 a": "One edge of the lattice, a",
 "狭い": "Narrow",
 "広い": "Wide",
 "広げてみる": "Try widening it",
 "検出角をピークに合わせる": "Match the detection angle to the peak",
 "角だけ（単純立方）": "Corners only (simple cubic)",
 "中央にも（体心立方）": "Centre too (body-centred cubic)",
 "中央にも原子を置く": "Put an atom at the centre too",
 "中央の原子を取り除く": "Remove the centre atom",
 "(100)を見る": "Look at (100)",
 "(110)を見る": "Look at (110)",
 "短い並び": "Short arrangement",
 "長い並び": "Long arrangement",
 "小さくしてみる": "Try making it smaller",
 "大きくしてみる": "Try making it larger",
 "X線": "X-ray",
 "(100)の面：この断面では横の列": "The (100) planes: the horizontal rows in this cross-section",
 "a = 4.00 Å のまま、中央の原子だけを変える": "With a = 4.00 Å unchanged, only the centre atom changes",
 "並びが続く長さ L = {0} nm": "Length of the continuing arrangement L = {0} nm",
 "相対強度（同じ尺度）": "Relative intensity (same scale)",
 "散乱角 2θ（°）  → 大きい角度": "Scattering angle 2θ (°) → larger angles",
 "この面のピーク <strong>{0}°</strong> <span>（はじめから {1}°）</span><br>まず(100)の寄与1本だけを表示中。": "The peak of this plane <strong>{0}°</strong> <span>(from the start: {1}°)</span><br>For now, only the single (100) contribution is shown.",
 "({0}) の強度係数 <strong>{1}%</strong> / 元の格子 = 100%<br>{2}": "Intensity factor of ({0}) <strong>{1}%</strong> / the original lattice = 100%<br>{2}",
 "中央が同じ原子で埋まると、このピークは消える。": "When the centre is filled with the same atom, this peak vanishes.",
 "こちらは波がそろう。中央を埋めてもピークは残る。": "Here the waves line up. Fill the centre, and the peak remains.",
 "ピークの幅 <strong>{0}°</strong> / 中心は <strong>{1}°</strong> のまま<br>横軸を拡大中。広がると山は低くなる（面積は一定）。": "Peak width <strong>{0}°</strong> / the centre stays at <strong>{1}°</strong><br>The horizontal axis is zoomed. As it widens, the mountain lowers (the area is constant).",
 "隣の面の波": "Wave from the neighbouring plane",
 "道のり差 {0} 波長": "Path difference {0} wavelengths",
 "検出角は 2θ = {0}°。{1} 棒は8枚の面から来る波の一致度。": "The detection angle is 2θ = {0}°. {1} The bars are the agreement of the waves from the 8 planes.",
 "道のりの差がちょうど1波長。山と山が重なり、強く届きます。": "The path difference is exactly one wavelength. Crest adds to crest, and it arrives strongly.",
 "格子を動かすと、同じ検出角では波の山がずれます。「検出角をピークに合わせる」で、そろう角度を探そう。": "Move the lattice, and at the same detection angle the wave crests shift. Use “Match the detection angle to the peak” to find the angle where they line up.",
 "角の原子": "Corner atom",
 "(100)では中央の原子が半周期ずれた波を返す。山と谷が重なり、同じ強さなら合計はゼロ。原子が消えたのではなく、届く波が打ち消された。": "For (100), the centre atom returns a wave shifted by half a cycle. Crest overlaps trough, and at equal strength the sum is zero. The atom has not disappeared — the arriving wave was cancelled.",
 "(110)では中央の原子の波も1周期ぶんずれて、山どうしが重なる。この面のピークは残る。上のグラフは、原子の総散乱能をそろえて比較しています。": "For (110), the centre atom's wave is shifted by a full cycle, and crest adds to crest. This plane's peak remains. The graph above compares with the atoms' total scattering power matched.",
 "角度が、ピークから少しずれたとき": "When the angle is slightly off the peak",
 "矢印は各面から来る波の位相。短い並びは少し角度がずれても向きが近い。長い並びではずれが積み重なって打ち消し合い、「ぴったりの角度」だけが強く残る。": "The arrows are the phases of the waves from each plane. In a short arrangement, the directions stay close even if the angle shifts a little. In a long arrangement, the shifts accumulate and cancel, and only the “exact angle” remains strong.",
 "単位格子1個の模式図": "Schematic of one unit cell",
 "規則正しい並びの模式図": "Schematic of a regular arrangement",
 "(110)ピークを拡大": "Zooming the (110) peak",
 "1組の面 (100) だけ表示": "Showing only one set of planes, (100)",
 "つまみを右へ。ピークは左へ。次に波をそろえてみよう。": "Knob to the right. The peak goes left. Next, let us line up the waves.",
 "(100)と(110)を切り替えて、足した波を比べよう。": "Switch between (100) and (110), and compare the summed waves.",
 "変わるのは間隔ではなく、並びが続く長さ。": "What changes is not the spacing, but the length over which the arrangement continues.",
 "正解。間隔が狭くなると、波がそろう角度は大きくなる。位置＝間隔、消える条件＝並び、幅＝並びの長さ。この3つを区別できた！": "Correct. When the spacing narrows, the angle where the waves line up grows. Position = spacing, vanishing = arrangement, width = length of the arrangement. You distinguished all three!",
 "小さくなると主に「幅」が変わる。今回は「位置」が右へ動いたので、間隔が狭くなったと考えます。実験Aに戻って確かめよう。": "When things get smaller, mainly the “width” changes. This time the “position” moved right, so we take it that the spacing narrowed. Go back to Experiment A and check.",
 "中央の原子は一部のピークを打ち消す。全部の位置が右へ動く場合は、格子の間隔が狭くなったと考えます。": "The centre atom cancels some of the peaks. When all the positions move right, we take it that the lattice spacing narrowed.",
 "この波長では回折しない": "No diffraction at this wavelength",
 "破線は原子の載らない面（間隔を示す補助面）": "Dashed planes carry no atoms (helper planes showing the spacing)",
 "相対強度（尺度は固定）": "Relative intensity (fixed scale)",
 "散乱角 2θ（°）": "Scattering angle 2θ (°)",
 "軸": "Axis",
 "面が軸を切る位置": "Where the plane cuts the axis",
 "逆数 → 番号": "Reciprocal → number",
 "平行（∞）": "Parallel (∞)",
 "一辺の位置（1）": "At one edge (1)",
 "一辺の 1/{0}": "At 1/{0} of the edge",
 "3つを並べると <b>({0})</b>。{1}": "Lining the three up gives <b>({0})</b>. {1}",
 "x と z は1の位置で切り、y 軸とは平行。": "It cuts x and z at the 1 position, and is parallel to the y axis.",
 "x は1の位置で切り、y・z 軸とは平行。": "It cuts x at the 1 position, and is parallel to the y and z axes.",
 "x を半分の位置で切る面。同じ向きの (100) より面間隔は半分。なお、この代表面そのものには原子は載っていない。(100) の原子層のちょうど中間を通る、間隔を示すための補助面。": "A plane that cuts x at the halfway position. Its spacing is half that of (100), which has the same orientation. Note that no atoms lie on this representative plane itself. It is a helper plane showing the spacing, passing exactly midway between the (100) atomic layers.",
 "a = {0} Å が基準。a を変えて離すと、前のパターンが灰色で残る。": "a = {0} Å is the reference. Move a away from it, and the previous pattern remains in grey.",
 "a {0} → {1} Å：全部のピークが{2}側へ（最初のピーク {3}° → {4}°）。面間隔が狭い → そろう角度は大きい。": "a {0} → {1} Å: all the peaks move to {2} angles (first peak {3}° → {4}°). Narrower plane spacing → larger lining-up angle.",
 "いま <strong>{0} 組</strong> ／ 全 {1} 組 ・ ピーク <strong>{2} 本</strong> ― 組を足すと、その組のピークが増える": "Now <strong>{0} sets</strong> of all {1} sets · <strong>{2}</strong> peaks — add a set, and its peaks are added",
 "面間隔が波長の半分より狭く、この波長ではBragg条件を満たす角度がありません。": "The plane spacing is narrower than half the wavelength, so at this wavelength there is no angle satisfying the Bragg condition.",
 "このピークは表示範囲の右側（90°より大きい角度）。": "This peak is to the right of the display range (an angle larger than 90°).",
 "この面の波は打ち消し合うため、ピークが消える。目印は元の位置。": "The waves of this plane cancel, so the peak vanishes. The marker stays at the original position.",
 "立方晶では (101) と (110) は向きが違っても同じ間隔。ピークは同じ位置に重なる。": "In a cubic crystal, (101) and (110) have the same spacing even though their orientations differ. Their peaks land at the same position.",
 "金色のピークは、舞台の面と同じ間隔をもつ面の寄与をまとめたもの。": "The gold peak gathers the contributions of the planes with the same spacing as the plane on stage.",
 "<span>選んだ面 <b>({0})</b></span><span>面の間隔 <b>{1} Å</b></span><span>波がそろう角度 2θ <b>{2}</b></span><span>ピークの幅 <b>{3}</b></span>": "<span>Chosen plane <b>({0})</b></span><span>Plane spacing <b>{1} Å</b></span><span>Angle where the waves line up, 2θ <b>{2}</b></span><span>Peak width <b>{3}</b></span>",
 "選んだ面": "Chosen plane",
 "面の間隔": "Plane spacing",
 "波がそろう角度 2θ": "Angle where the waves line up, 2θ",
 "ピークの幅": "Peak width",
 "実験 A / 格子を広げる": "Experiment A / Widen the lattice",
 "原子の間隔を広げると、ピークはどちらへ？": "If you widen the spacing between atoms, which way does the peak move?",
 "体心立方・2 × 2 × 2 単位格子": "Body-centred cubic, 2 × 2 × 2 unit cells",
 "中央の原子の入り具合を変化中": "Changing how much the centre atom is in",
 "いまの深さ：装置 ― 数十 cm": "Current depth: the instrument — tens of cm",
 "いまの深さ：試料面 ― mm": "Current depth: the sample surface — mm",
 "いまの深さ：粉の粒 ― µm": "Current depth: a powder grain — µm",
 "いまの深さ：結晶格子 ― nm": "Current depth: the crystal lattice — nm",
 "いまの深さ：面の間隔 ― Å": "Current depth: the plane spacing — Å",
 "潜行中… 試料面に近づいています": "Diving… approaching the sample surface",
 "潜行中… 粉の粒の中へ入っていきます": "Diving… entering a powder grain",
 "潜行中… 結晶格子が見えてきました": "Diving… the crystal lattice is coming into view",
 "潜行中… 面の積み重なりに着地します": "Diving… landing on the stack of planes",
 "原子レベルに着地 — 格子をドラッグで少し回せます": "Landed at the atomic level — drag the lattice to turn it a little",
 "装置ビューに戻りました": "Back to the instrument view",
 "装置（反射法・円形ホルダー）": "Instrument (reflection geometry, circular holder)",
 "ドラッグで回せます／アームの動きはグラフと連動": "Drag to rotate / the arm's motion is linked to the graph",
 "結晶の舞台": "The crystal stage",
 "ドラッグで回転": "Drag to rotate",
 "ドラッグで回転 ／ 原子をクリックすると電子の多さが変わる": "Drag to rotate / click an atom to change its electron count",
 "原子をクリックすると、電子の多さが変わる": "Click an atom to change how many electrons it has",
 "舞台：結晶格子と波の経路": "Stage: the crystal lattice and the wave paths",
 "舞台：波の経路と格子の間隔": "Stage: the wave paths and the lattice spacing",
 "舞台：面の組を1つ見る": "Stage: looking at one set of planes",
 "舞台：面の組が増えていく": "Stage: sets of planes being added",
 "舞台：原子と、電子の雲": "Stage: atoms and their electron clouds",
 "舞台：結晶格子と面の組": "Stage: the crystal lattice and sets of planes",
 "舞台：結晶格子の姿": "Stage: the form of the crystal lattice",
 "舞台：結晶格子とX線源": "Stage: the crystal lattice and the X-ray source",
 "舞台：結晶格子と、中央の原子": "Stage: the crystal lattice and the centre atom",
 "({0}) の面の組": "The ({0}) set of planes",
 "そもそもピークって何なのか、という問いから1つずつ。触れる玩具で答えを確かめながら、粉末XRDの読み方をたどる入門ページ。": "Starting from the question “what is a peak, really?”, check one thing at a time. An introduction to reading powder XRD, following the answers with touchable toys.",
 "XRD（X線回折）の原理を触って学べるシミュレーションツール": "A simulation tool for learning the principles of XRD (X-ray diffraction) by touch",
 "そもそもピークって何なのか": "What is a peak, really?",
 "チャート": "Chart",
 "リセット": "Reset",
 "ピークが立つ角度にだけ、結晶からの強い散乱が集中している。": "Strong scattering from the crystal concentrates only at the angles where peaks stand.",
 "層が増えるほど、ピークは高く、細くなる。": "The more layers, the higher and narrower the peak.",
 "ピークは、結晶の規則正しさそのものを見ている。": "A peak is looking at the crystal's regularity itself.",
 "間隔が狭いほど、そろう角度は大きくなる。": "The narrower the spacing, the larger the angle at which the waves align.",
 "中央の原子の波が半周期ずれて打ち消し合うので、その組のピークだけが消える。": "The centre atom's wave arrives half a cycle out of step and cancels the others out, so only that family's peak vanishes.",
 "ピークの角度は、結晶の間隔と、X線の波長の両方で決まる。": "A peak's angle is decided by both the crystal's spacing and the X-ray wavelength.",
 "ピークとは、届いた波どうしが強め合った角度のこと。遠回りの区間にある目盛りで、「何波長分か」を数えられる。": "A peak is an angle where the arriving waves reinforce each other. The scale marks along the detour let you count how many wavelengths it spans.",
 "乱れを上げると、面と面の間隔が1枚ごとにランダムにずれる。": "Raise the disorder, and the spacing between planes shifts at random from layer to layer.",
 "面の組を切り替えると、舞台の2枚と間隔が変わる。間隔は組ごとに決まっていて、変える量ではない。": "Switch the set of planes, and the two planes on stage and their spacing change. The spacing is fixed for each set — it is not a quantity you adjust.",
 "金色が、いま選んでいる面の組のピーク。": "The gold peak is the one for the set of planes you have selected.",
 "原子をクリックすると、電子の多さが「大」と「小」で切り替わる。並びと間隔は固定のまま、電子の多さだけを原子ごとに変える実験。高さは、27個の原子が出す波の合計で決まる。": "Click an atom, and its number of electrons toggles between “large” and “small”. The arrangement and spacing stay fixed — this experiment changes only the electrons, atom by atom. The heights are decided by the sum of the waves from all 27 atoms.",
 "X線が見るのは、原子のまわりの電子の雲。電子が多い原子ほど強く散らす。": "What X-rays see is the cloud of electrons around the atom. The more electrons an atom has, the more strongly it scatters.",
 "中央に原子が入ると、消えるピークが出る。下の波の図で確かめられる。": "Put an atom in the centre, and some peaks vanish. You can check why in the wave diagram below.",
 "消えたピークの位置には、灰色の破線と「消」の目印が残る。": "At the position of a vanished peak, a grey dashed line and a “gone” mark remain.",
 "線源の金属が変わると、出てくるX線の波長が変わる。": "Change the source's metal, and the wavelength of the X-rays it produces changes.",
 "線源ボタンを押すと、スライダーがその波長に合う。λ が間隔の2倍を超えた組は、測れなくなる。": "Press a source button, and the slider moves to its wavelength. Once λ exceeds twice a set's spacing, that set can no longer be measured.",
 "本当の装置では、波長は線源ごとに決まった値で、連続的には動かせません。このスライダーは学び用の仕掛けです。": "On a real instrument, the wavelength is a fixed value for each source and cannot be moved continuously. This slider is a learning device.",
 "入口で測った金属のパターンを、いまの波長で計算し直したもの。結晶は変えていないのに、ピーク全体が動く。": "The metal pattern measured at the entrance, recomputed at the current wavelength. The crystal is unchanged, yet the whole pattern moves."
};
  var lang = 'ja';
  try {
    var saved = window.localStorage.getItem('xrd-lang');
    if (saved === 'en' || saved === 'ja') lang = saved;
  } catch (e) {}
  var listeners = [];
  function subst(s, args) {
    return s.replace(/\{(\d+)\}/g, function (m, i) {
      var v = args[+i];
      return v === undefined ? m : String(v);
    });
  }
  function T(s) {
    if (typeof s !== 'string') return s;
    var out = s, pre = '', post = '';
    if (lang === 'en') {
      if (Object.prototype.hasOwnProperty.call(DICT, s)) {
        out = DICT[s];
      } else {
        var t = s.trim();
        if (t !== s && Object.prototype.hasOwnProperty.call(DICT, t)) {
          out = DICT[t];
          pre = s.match(/^\s*/)[0];
          post = s.match(/\s*$/)[0];
        }
      }
    }
    if (arguments.length > 1) out = subst(out, Array.prototype.slice.call(arguments, 1));
    return pre + out + post;
  }
  window.T = T;

  /* ---- static text: text nodes + aria-labels, matched by the
     trimmed Japanese original; originals are kept so switching
     back restores the page exactly. ---- */
  var origText = new WeakMap();
  var origAttr = new WeakMap();
  function textNodes(root) {
    var out = [];
    if (!root || !document.createTreeWalker) return out;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = n.parentNode;
        if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    while (w.nextNode()) out.push(w.currentNode);
    return out;
  }
  function applyTextNode(n) {
    if (!origText.has(n)) origText.set(n, n.nodeValue);
    var raw = origText.get(n);
    if (lang !== 'en') { if (n.nodeValue !== raw) n.nodeValue = raw; return; }
    var core = raw.trim();
    if (Object.prototype.hasOwnProperty.call(DICT, core)) {
      var lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
      n.nodeValue = lead + DICT[core] + trail;
    }
  }
  function applyAttr(el) {
    var v = el.getAttribute('aria-label');
    if (v == null) return;
    if (!origAttr.has(el)) origAttr.set(el, v);
    var orig = origAttr.get(el);
    if (lang === 'en' && Object.prototype.hasOwnProperty.call(DICT, orig)) el.setAttribute('aria-label', DICT[orig]);
    else if (el.getAttribute('aria-label') !== orig) el.setAttribute('aria-label', orig);
  }
  function applyWithin(root) {
    if (!root) return;
    textNodes(root).forEach(applyTextNode);
    if (root.querySelectorAll) root.querySelectorAll('[aria-label]').forEach(applyAttr);
    if (root.getAttribute && root.getAttribute('aria-label') != null) applyAttr(root);
  }

  /* ---- meta (description / OGP): translated by exact match ---- */
  var metaEls = [];
  function collectMeta() {
    metaEls = [];
    document.querySelectorAll('meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[name="twitter:title"], meta[name="twitter:description"]').forEach(function (el) {
      metaEls.push({ el: el, orig: el.getAttribute('content') });
    });
  }
  function applyMeta() {
    metaEls.forEach(function (m) {
      if (lang === 'en' && Object.prototype.hasOwnProperty.call(DICT, m.orig)) m.el.setAttribute('content', DICT[m.orig]);
      else m.el.setAttribute('content', m.orig);
    });
  }

  /* ---- the toggle: a small JA | EN switch at the header's right
     end, beside the duration note. ---- */
  function updateToggle() {
    document.querySelectorAll('.lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === lang));
    });
  }
  function buildToggle() {
    var header = document.querySelector('header');
    if (!header || header.querySelector('.lang-switch')) return;
    var sw = document.createElement('span');
    sw.className = 'lang-switch';
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', 'Language');
    sw.innerHTML = '<button type="button" data-l="ja">JA</button><span aria-hidden="true">|</span><button type="button" data-l="en">EN</button>';
    sw.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button') : null;
      if (b) setLang(b.getAttribute('data-l'));
    });
    var dur = header.querySelector('.duration');
    if (dur) {
      var wrap = document.createElement('span');
      wrap.className = 'lang-wrap';
      header.insertBefore(wrap, dur);
      wrap.appendChild(dur);
      wrap.appendChild(sw);
    } else {
      header.appendChild(sw);
    }
    updateToggle();
  }

  function setLang(l) {
    if (l !== 'en' && l !== 'ja') return;
    lang = l;
    try { window.localStorage.setItem('xrd-lang', l); } catch (e) {}
    document.documentElement.setAttribute('lang', l === 'en' ? 'en' : 'ja');
    applyWithin(document.documentElement);
    applyMeta();
    updateToggle();
    listeners.slice().forEach(function (fn) { try { fn(l); } catch (e) {} });
  }

  window.I18N = {
    get lang() { return lang; },
    t: T,
    setLang: setLang,
    applyWithin: applyWithin,
    onChange: function (fn) { listeners.push(fn); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    collectMeta();
    buildToggle();
    if (lang === 'en') {
      document.documentElement.setAttribute('lang', 'en');
      applyWithin(document.documentElement);
      applyMeta();
    }
  });
})();
