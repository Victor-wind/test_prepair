// USA-J-AIO sample problems (40 questions) with answer key and worked explanations.
// Math is written in LaTeX between $...$ / $$...$$ and rendered by KaTeX.

(function () {
  // Helpers -----------------------------------------------------------------
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const code = (s) => `<pre class="code"><code>${esc(s.replace(/^\n/, "").replace(/\s+$/, ""))}</code></pre>`;
  const mat = (rows) => "\\begin{bmatrix}" + rows.map((r) => r.join(" & ")).join(" \\\\ ") + "\\end{bmatrix}";
  const m = (rows) => "$" + mat(rows) + "$";
  const table = (head, rows) =>
    `<table class="data"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>` +
    rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") +
    `</tbody></table>`;

  window.TOPICS = {
    data: { name: "Data & Features", icon: "🧮" },
    ml: { name: "ML Fundamentals", icon: "🧠" },
    nn: { name: "Neural Networks", icon: "🕸️" },
    linalg: { name: "Linear Algebra", icon: "📐" },
    train: { name: "Training & Optimization", icon: "📉" },
    eval: { name: "Evaluation & Metrics", icon: "📊" },
    code: { name: "Python & Code Reading", icon: "🐍" },
    genai: { name: "Generative & Language Models", icon: "✨" },
    ethics: { name: "Responsible AI", icon: "⚖️" },
  };

  window.QUESTIONS = [
    {
      id: 1, topic: "data",
      stem: `<p>A pet-photo app records five features in this order: pointed ears, collar, striped fur, visible tail, and indoors. It uses 1 for yes and 0 for no. An indoor cat has pointed ears and a collar, no stripes, and its tail is out of view. Which vector represents the photo?</p>`,
      choices: ["$[1, 1, 0, 1, 0]$", "$[1, 0, 1, 0, 1]$", "$[1, 1, 0, 0, 1]$", "$[0, 1, 0, 0, 1]$", "$[1, 1, 1, 0, 1]$"],
      answer: "C",
      explanation: `<p>Go feature by feature in the stated order: pointed ears = 1, collar = 1, striped fur = 0, visible tail = 0 (out of view), indoors = 1. That gives $[1, 1, 0, 0, 1]$.</p><p><b>Key idea:</b> a feature vector only makes sense if every position always means the same feature.</p>`,
    },
    {
      id: 2, topic: "nn",
      stem: `<p>A residual block computes $\\mathbf{x} + F(\\mathbf{x})$. The designer wants the block to pass its input through unchanged when the learned branch has no useful correction. What can $F(\\mathbf{x})$ output to make that happen?</p>`,
      choices: ["$\\mathbf{x}$", "$2\\mathbf{x}$", "$-\\mathbf{x}$", "The same nonzero constant for every input", "The zero vector"],
      answer: "E",
      explanation: `<p>We need $\\mathbf{x} + F(\\mathbf{x}) = \\mathbf{x}$, so $F(\\mathbf{x}) = \\mathbf{0}$.</p><p><b>Key idea:</b> residual (skip) connections make it easy for a layer to learn "do nothing" — just output zero — which helps very deep networks train.</p>`,
    },
    {
      id: 3, topic: "ml",
      stem: `<p>Three projects train AI systems. (1) Pictures are paired with correct recycling-bin names. (2) Objects are grouped by similarity using unlabeled examples. (3) A game agent learns by receiving points for successful actions. Which matching is correct?</p>`,
      choices: ["Unsupervised, supervised, reinforcement", "Reinforcement, unsupervised, supervised", "Supervised, reinforcement, unsupervised", "Supervised, supervised, supervised", "Supervised, unsupervised, reinforcement"],
      answer: "E",
      explanation: `<ul><li><b>Supervised:</b> inputs come with correct labels (bin names).</li><li><b>Unsupervised:</b> no labels; find structure such as clusters.</li><li><b>Reinforcement:</b> learn from rewards (points) earned by actions.</li></ul>`,
    },
    {
      id: 4, topic: "ml",
      stem: `<p>A transit app predicts the number of minutes until a bus arrives and whether it will be crowded. Which statement is correct?</p>`,
      choices: [
        "Arrival time is a regression target. Crowding is a classification target.",
        "Both are regression targets because both concern buses.",
        "Both are classification targets because both are predictions.",
        "Arrival time is a classification target. Crowding is a regression target.",
        "Both are regression targets if the app stores crowded as 1 and not crowded as 0.",
      ],
      answer: "A",
      explanation: `<p>Minutes is a continuous number → <b>regression</b>. Crowded / not crowded is a category → <b>classification</b>. Encoding a category as 0/1 does not turn it into a regression problem (E is a trap).</p>`,
    },
    {
      id: 5, topic: "nn",
      stem: `<p>A game character uses this artificial neuron:</p>` + code(`
def action_signal(energy, danger):
    number = 2 * energy - danger - 1
    return max(0, number)`) + `<p>Its energy is 2. Its danger reading increases from 5 to 6. What happens to the output?</p>`,
      choices: ["It drops from $-2$ to $-3$.", "It drops from 2 to 1.", "It rises from 0 to 1.", "It drops from 1 to 0.", "It stays at 0."],
      answer: "E",
      explanation: `<p>Danger 5: $2\\cdot2 - 5 - 1 = -2$, and $\\max(0,-2) = 0$.<br>Danger 6: $2\\cdot2 - 6 - 1 = -3$, and $\\max(0,-3) = 0$.</p><p><b>Key idea:</b> this is a ReLU. It never outputs negatives (so A is impossible), and when the input is negative, small changes have no effect on the output.</p>`,
    },
    {
      id: 6, topic: "genai",
      stem: `<p>During diffusion training, a program makes two noisy versions of the same clean image by sampling different noise each time. The network learns to predict the noise added in each example. Why can the program supply these training targets automatically?</p>`,
      choices: [
        "Both versions use the clean image’s object label as their noise target.",
        "The program knows which noise it added to each version.",
        "Both versions must contain the same noise because they share a clean image.",
        "The network’s first guess becomes the correct target.",
        "The program assigns every pixel a target of zero.",
      ],
      answer: "B",
      explanation: `<p>The program itself generated the noise, so it simply remembers it and uses it as the answer. No human labeling is needed — this is <b>self-supervised</b> learning.</p>`,
    },
    {
      id: 7, topic: "data",
      stem: `<p>A music app records how many songs a listener played in five genres. One listener has the vector $[2, 0, 4, 2, 6]$. Which other listener divides their plays among the five genres in exactly the same proportions?</p>`,
      choices: ["$[3, 1, 5, 3, 7]$", "$[1, 0, 2, 1, 3]$", "$[4, 0, 2, 2, 6]$", "$[2, 0, 4, 2, 5]$", "$[2, 0, 4, 3, 5]$"],
      answer: "B",
      explanation: `<p>Same proportions means one vector is a positive multiple of the other. $[1,0,2,1,3] = \\tfrac12 [2,0,4,2,6]$.</p><p>Option A adds 1 to every entry — adding changes proportions; only multiplying preserves them.</p>`,
    },
    {
      id: 8, topic: "ethics",
      stem: `<p>A school club wants voice recordings to train a reading assistant. It wants students to understand how recordings will be used and be able to decline while still joining the same club activities. Which plan meets both goals?</p>`,
      choices: [
        "Explain how recordings will be used, then require a recording from everyone who joins.",
        "Explain the training use before recording, ask each student to opt in, and offer the same activities to students who decline.",
        "Record everyone during the first activity, then ask permission before using the recordings for training.",
        "Let students decline recording, but describe the purpose only as future school projects.",
        "Ask students to opt in and explain the training use, but offer the main activities only to students who record.",
      ],
      answer: "B",
      explanation: `<p>Check both goals for every option: (1) <b>informed</b> — they understand the use <i>before</i> recording; (2) <b>free choice</b> — declining has no penalty. Only B satisfies both. A and E penalize declining; C records before asking; D is vague about the purpose.</p>`,
    },
    {
      id: 9, topic: "ml",
      stem: `<p>A recycling robot uses this decision tree. If an item is metal, send it to recycling. Otherwise, send it to landfill if it is dirty and to recycling if it is clean.</p><p>The robot sees a dirty metal can and a dirty plastic tray. Both are then cleaned and scanned again. Which decision changes?</p>`,
      choices: [
        "Both items change from landfill to recycling.",
        "Only the can changes from landfill to recycling.",
        "Only the tray changes from recycling to landfill.",
        "Both decisions stay the same because neither material changed.",
        "Only the tray changes from landfill to recycling.",
      ],
      answer: "E",
      explanation: `<p>The can is metal, so the tree sends it to recycling <i>without ever checking cleanliness</i> — it stays recycling. The tray is not metal, so cleanliness matters: dirty → landfill, clean → recycling.</p><p><b>Key idea:</b> in a decision tree, a feature only matters on the branches where it is tested.</p>`,
    },
    {
      id: 10, topic: "code",
      stem: `<p>A trained model should use the same learned weight each time it predicts.</p>` + code(`
def predict(x, weights):
    score = x * weights[0]
    weights[0] += 1
    return score

weights = [2]
print(predict(3, weights))
print(predict(3, weights))`) + `<p>What happens?</p>`,
      choices: [
        "It prints 6 twice because the input is the same.",
        "It prints 9 twice because the weight increases before either score is calculated.",
        "It prints 9, then 12 because the new weight is used immediately in each call.",
        "It prints 6, then 9 because the first prediction changes the weight used by the second.",
        "It prints 6 twice because a function cannot change a list it receives.",
      ],
      answer: "D",
      explanation: `<p>First call: score $= 3 \\cdot 2 = 6$, then the weight becomes 3. Second call: score $= 3 \\cdot 3 = 9$.</p><p><b>Key idea:</b> Python lists are passed by reference, so a function <i>can</i> modify the caller’s list. That is a bug here — prediction should not change the model.</p>`,
    },
    {
      id: 11, topic: "eval",
      stem: `<p>Predictor P misses its delivery-time estimates by 0, 0, and 6 minutes. Predictor Q misses by 2, 2, and 2 minutes. The company changes its evaluation from the sum of absolute errors to the sum of squared errors. How does the comparison change?</p>`,
      choices: [
        "P wins under both measures.",
        "Q wins under both measures.",
        "P wins under absolute error and Q wins under squared error.",
        "They tie under absolute error and Q wins under squared error.",
        "They tie under absolute error and P wins under squared error.",
      ],
      answer: "D",
      explanation: `<p>Absolute: P $= 0+0+6 = 6$, Q $= 2+2+2 = 6$ → tie.<br>Squared: P $= 0+0+36 = 36$, Q $= 4+4+4 = 12$ → Q wins (lower is better).</p><p><b>Key idea:</b> squared error punishes large mistakes much more heavily.</p>`,
    },
    {
      id: 12, topic: "eval",
      stem: `<p>A trained model assigns risk scores to packages.</p>` +
        table(["Package", "P", "Q", "R", "S"], [["Risk score", "0.9", "0.7", "0.6", "0.4"], ["Actually faulty?", "Yes", "No", "Yes", "No"]]) +
        code(`
def inspect(risk_score, threshold):
    return risk_score >= threshold`) + `<p>The team lowers the threshold from 0.8 to 0.5 and reuses the same scores. What changes?</p>`,
      choices: [
        "One more faulty package is inspected, with no extra false alarms.",
        "One more faulty package and one more good package are inspected. The scores stay the same.",
        "Two more faulty packages are inspected because the model learns from the lower threshold.",
        "One more good package is inspected, and the number of faulty packages caught stays the same.",
        "All four packages are inspected because the threshold is lower.",
      ],
      answer: "B",
      explanation: `<p>At 0.8: only P (faulty) is inspected. At 0.5: P, Q, R are inspected. New ones: R (faulty, a catch) and Q (good, a false alarm). S at 0.4 is still skipped.</p><p><b>Key idea:</b> changing the threshold changes decisions, not the model’s scores. Lower thresholds catch more positives but raise more false alarms.</p>`,
    },
    {
      id: 13, topic: "code",
      stem: `<p>A camera stores the rows of an image as lists inside <code>image</code>. A programmer wants to transpose it as shown.</p>$$${mat([[1, 2, 3], [4, 5, 6]])} \\longrightarrow ${mat([[1, 4], [2, 5], [3, 6]])}$$` + code(`
result = []
for c in range(3):
    new_row = []
    for r in range(2):
        new_row.append(________)
    result.append(new_row)`) + `<p>What belongs in the blank?</p>`,
      choices: ["<code>image[r][c]</code>", "<code>image[c][r]</code>", "<code>image[0][c]</code>", "<code>image[r][0]</code>", "<code>image[1 - r][c]</code>"],
      answer: "A",
      explanation: `<p>Each new row <code>c</code> is old column <code>c</code>. Walking down that column means varying the old row index <code>r</code>, so we read <code>image[r][c]</code>. For c = 0 this gives <code>[image[0][0], image[1][0]] = [1, 4]</code>. ✔</p><p>Option B would index row 2, which doesn’t exist (only rows 0 and 1).</p>`,
    },
    {
      id: 14, topic: "linalg",
      stem: `<p>A recommender stores reader preferences in the rows of $U$ and book features in the columns of $V$. Columns 1, 2, and 3 represent Books 1, 2, and 3.</p>$$U = ${mat([[1, 1], [1, 0]])}, \\quad V = ${mat([[2, 1, 2], [0, 2, 0]])}.$$<p>The product $UV$ gives the scores. For example, Reader 1’s score for Book 1 is $1\\cdot2 + 1\\cdot0 = 2$. The app updates $U$ while keeping $V$ fixed. Which statement is guaranteed?</p>`,
      choices: [
        "Both readers will give Book 2 the same score.",
        "Each reader will give Books 1 and 3 equal scores.",
        "Book 1’s score will stay the same for both readers.",
        "Book 2 will become the highest-scoring book for both readers.",
        "The two readers will give the same scores to all three books as each other.",
      ],
      answer: "B",
      explanation: `<p>Columns 1 and 3 of $V$ are identical: both are $[2, 0]$. Any reader row $[a, b]$ scores them $2a + 0b$ — the same number — no matter how $U$ changes.</p><p><b>Key idea:</b> if two items have identical feature vectors, no reader can tell them apart.</p>`,
    },
    {
      id: 15, topic: "linalg",
      stem: `<p>A rover starts at the center of a flat map. The movement vector $[1, -1]$ means one unit right and one unit down. The rover can scale either of its two movement commands by any number, then add the movements. Which pair lets it reach any point on the map?</p>`,
      choices: ["$[1, 1]$ and $[1, -1]$", "$[1, 2]$ and $[2, 4]$", "$[1, 0]$ and $[2, 0]$", "$[0, 1]$ and $[0, -1]$", "$[2, 2]$ and $[-1, -1]$"],
      answer: "A",
      explanation: `<p>Two vectors reach every point of the plane exactly when they <b>don’t point along the same line</b> (they are linearly independent). In B, C, D, E one vector is a multiple of the other, so the rover is stuck on a single line. $[1,1]$ and $[1,-1]$ point in different directions, so they <i>span</i> the plane.</p>`,
    },
    {
      id: 16, topic: "linalg",
      stem: `<p>A classifier receives redness $r$ and roundness $s$, in that order. Each row of its weight matrix gives the weights for one score.</p>$$W = ${mat([[2, 1], [1, 3]])}.$$<p>For example, the first row gives $2r + s$. The code uses the rows of $W$ as <code>weights</code>.</p>` + code(`
def scores(features, weights):
    output = []
    for row in weights:
        output.append(row[0] * features[0]
                      + row[1] * features[1])
    return output`) + `<p>New software sends the features in the order $[s, r]$. Which matrix keeps both scores the same, in their original order?</p>`,
      choices: [m([[1, 3], [2, 1]]), m([[2, 1], [1, 3]]), m([[2, 2], [3, 3]]), m([[1, 2], [3, 1]]), m([[3, 1], [1, 2]])],
      answer: "D",
      explanation: `<p>The scores must still be $2r + s$ and $r + 3s$. With input $[s, r]$, the first column multiplies $s$ and the second multiplies $r$:</p><ul><li>Score 1: $1\\cdot s + 2\\cdot r$ → row $[1, 2]$</li><li>Score 2: $3\\cdot s + 1\\cdot r$ → row $[3, 1]$</li></ul><p>So swap the <b>columns</b> of $W$, not the rows. (A swaps rows, which also reorders the scores.)</p>`,
    },
    {
      id: 17, topic: "eval",
      stem: `<p>A team tries 100 settings for a handwriting model. It chooses the setting with the highest validation accuracy, 90%. The validation examples were never used to calculate training updates. What should the team do for its final evaluation?</p>`,
      choices: [
        "Report 90% as an untouched test result.",
        "Adjust the model repeatedly until its test accuracy reaches 95%.",
        "Rename the validation set “test set” and evaluate again.",
        "Train on the validation examples, then report accuracy on those same examples.",
        "Freeze its choice and evaluate on a separate, untouched test set.",
      ],
      answer: "E",
      explanation: `<p>Picking the best of 100 settings <i>by</i> validation accuracy means the validation set influenced the model, so 90% is optimistically biased. An honest estimate needs data that played no part in any decision: a held-out <b>test set</b>, used once after everything is frozen.</p>`,
    },
    {
      id: 18, topic: "ml",
      stem: `<p>A wildlife classifier takes a majority vote among its $k$ nearest labeled photos. For one new photo, the five nearest labels, from closest to farthest, are fox, dog, dog, fox, fox. Which statement is correct?</p>`,
      choices: [
        "The prediction is Fox for all three settings $k = 1, 3, 5$.",
        "The predictions are Fox, Dog, and Dog for $k = 1, 3, 5$, respectively.",
        "The predictions are Fox, Dog, and Fox, so $k = 5$ must work best on new photos.",
        "The prediction is Dog at $k = 3$, so the closest photo must have the wrong label.",
        "The predictions are Fox, Dog, and Fox. This example alone cannot tell us which setting is most accurate on new photos.",
      ],
      answer: "E",
      explanation: `<p>$k=1$: fox. $k=3$: fox, dog, dog → Dog. $k=5$: 3 fox vs 2 dog → Fox.</p><p>One example tells us nothing about which $k$ generalizes best — that requires measuring accuracy on many held-out examples.</p>`,
    },
    {
      id: 19, topic: "eval",
      stem: `<p>A team builds a classifier that must recognize new physical objects. It can collect either 1,000 video frames showing 10 objects or 500 frames showing 100 objects. Which plan best tests whether the model works on new objects?</p>`,
      choices: [
        "Randomly split frames from the 10 objects so that each object appears in both sets.",
        "Use the 100-object collection and reserve whole objects for testing.",
        "Train on every frame in the 100-object collection and test on a random subset of those frames.",
        "Reserve frames from the 10 objects, then use their test scores to choose when to stop training.",
        "Compare the training accuracies and select whichever model scores higher.",
      ],
      answer: "B",
      explanation: `<p>To test on <i>new objects</i>, the test objects must never appear in training. Frames of the same object are nearly identical, so a random frame split leaks information. Holding out whole objects (a <b>group split</b>) from the more diverse collection is the honest test.</p>`,
    },
    {
      id: 20, topic: "ethics",
      stem: `<p>A speech recognizer has these test results:</p>` +
        table(["Speaker group", "Recordings", "Accuracy"], [["Accent P", "900", "96%"], ["Accent Q", "100", "60%"]]) +
        `<p>Accent Q was rare in training. The team can obtain transcripts for 100 more recordings. Which plan most directly addresses the gap and checks whether it improves?</p>`,
      choices: [
        "Add recordings from Q, then evaluate on fresh examples from both groups separately.",
        "Add recordings from P, then report only overall accuracy.",
        "Add recordings from Q, then evaluate only on those same training recordings.",
        "Add recordings from Q, then remove Q from the final test set.",
        "Add recordings from P, then combine both groups into one reported score.",
      ],
      answer: "A",
      explanation: `<p>The problem is under-representation of Q, so add Q data. To <i>check</i> the fix, measure each group <b>separately</b> on <b>fresh</b> data. An overall average would hide the gap, because P dominates the test set (900 vs 100).</p>`,
    },
    {
      id: 21, topic: "nn",
      stem: `<p>A robot updates its memory as it receives messages. Each triple gives how much old memory to keep, how much new information to write, and the candidate value.</p>` + code(`
memory = 4
gates = [(1, 0, 9), (0, 1, 2), (1, 0, 7)]

for keep, write, candidate in gates:
    memory = keep * memory + write * candidate`) + `<p>Which change leaves the final memory the same?</p>`,
      choices: [
        "Change the first candidate from 9 to 99.",
        "Change the second candidate from 2 to 20.",
        "Change the second write amount from 1 to 0.",
        "Change the last keep amount from 1 to 0.",
        "Change the last write amount from 0 to 1.",
      ],
      answer: "A",
      explanation: `<p>Trace: $4 \\to 1\\cdot4 + 0\\cdot9 = 4 \\to 0\\cdot4 + 1\\cdot2 = 2 \\to 1\\cdot2 + 0\\cdot7 = 2$.</p><p>The first candidate is multiplied by write $= 0$, so changing it does nothing. Every other change alters the result (B → 20, C → 0, D → 0, E → 9).</p><p><b>Key idea:</b> this is how gates in LSTMs/GRUs work — a closed write gate blocks the input.</p>`,
    },
    {
      id: 22, topic: "data",
      stem: `<p>A clustering program compares an object at $(0, 0)$ with centers A at $(0, 3)$ and B at $(2, 0)$.</p>` + code(`
def distance_squared(p, center):
    return ((p[0] - center[0]) ** 2
            + (p[1] - center[1]) ** 2)`) + `<p>The nearer center wins. The first coordinate is then expressed in a smaller unit, multiplying every first coordinate by 10. What happens?</p>`,
      choices: ["The assignment changes from B to A.", "The assignment changes from A to B.", "A wins both times.", "B wins both times.", "Both comparisons are ties."],
      answer: "A",
      explanation: `<p>Before: $d^2(A) = 9$, $d^2(B) = 4$ → B wins.<br>After: A is still $(0,3)$, $d^2 = 9$; B becomes $(20, 0)$, $d^2 = 400$ → A wins.</p><p><b>Key idea:</b> distance-based methods depend on feature units — that’s why we normalize/scale features.</p>`,
    },
    {
      id: 23, topic: "train",
      stem: `<p>Two training runs use the same four good-part photos and four faulty-part photos. Each starts with weight $w = 5$. At that starting weight, each good-part photo contributes an update signal of $+1$, and each faulty-part photo contributes $-3$. The model adds the mean signal of its batch to $w$.</p><p>Run P’s first batch has four good-part photos. Run Q’s first batch has two good-part and two faulty-part photos. What are the weights after the first update, in the order (P, Q)?</p>`,
      choices: ["$(6, 6)$", "$(9, 1)$", "$(4, 6)$", "$(6, 4)$", "$(5, 5)$"],
      answer: "D",
      explanation: `<p>P: mean $= (1+1+1+1)/4 = 1$ → $w = 6$.<br>Q: mean $= (1+1-3-3)/4 = -1$ → $w = 4$.</p><p><b>Key idea:</b> the batch composition changes the update direction. Unbalanced batches can push the model the wrong way — a reason to shuffle data.</p>`,
    },
    {
      id: 24, topic: "train",
      stem: `<p>A model predicts a number using $wx$. A programmer tries to improve it:</p>` + code(`
w = -2
x = -2
target = 6

prediction = w * x
error = target - prediction
w = w + 0.1 * error`) + `<p>What happens when the prediction is recalculated using the new <code>w</code>?</p>`,
      choices: [
        "It moves closer to 6 because <code>error</code> is positive.",
        "It becomes exactly 6.",
        "It moves farther from 6. Decreasing <code>w</code> to $-3$ would reach the target.",
        "It stays unchanged because <code>x</code> is negative.",
        "It becomes impossible to calculate.",
      ],
      answer: "C",
      explanation: `<p>prediction $= 4$, error $= 2$, new $w = -2 + 0.2 = -1.8$, new prediction $= (-1.8)(-2) = 3.6$ — farther from 6.</p><p>The update ignored the sign of $x$. The correct gradient step is $w \\leftarrow w + \\eta \\cdot \\text{error} \\cdot x$, which would <i>decrease</i> $w$. Indeed $w = -3$ gives $(-3)(-2) = 6$.</p>`,
    },
    {
      id: 25, topic: "eval",
      stem: `<p>A shop predicts tomorrow’s sales at the end of day $t$. The list <code>sales</code> contains the entire study period, including future test days.</p>` + code(`
average = sum(sales) / len(sales)
features, targets = [], []

for t in range(1, len(sales) - 1):
    features.append([sales[t], average])
    targets.append(sales[t + 1])`) + `<p>Which change makes the average use only information available by day $t$?</p>`,
      choices: [
        "Shuffle the entire list before calculating its average.",
        "Round the entire list’s average to a whole number.",
        "Replace the average with tomorrow’s sales.",
        "Recalculate the entire list’s average separately for each day.",
        "Calculate each day’s average using only sales from the beginning through day $t$.",
      ],
      answer: "E",
      explanation: `<p>Averaging the whole list uses future days — <b>data leakage</b>. A running average of <code>sales[0..t]</code> only uses the past. A, B, D still use the full list; C uses the target itself.</p>`,
    },
    {
      id: 26, topic: "nn",
      stem: `<p>A camera sees a dark box 2 pixels wide and 3 pixels tall, surrounded by a light wall. The six pixels with brightness 40 form the box. The filter examines the middle three rows and rightmost three columns, crossing the box’s right edge.</p>$$\\underbrace{${mat([[160, 160, 160, 160], [160, 40, 40, 160], [160, 40, 40, 160], [160, 40, 40, 160], [160, 160, 160, 160]])}}_{\\text{Full image}} \\qquad \\underbrace{${mat([[40, 40, 160], [40, 40, 160], [40, 40, 160]])}}_{\\text{Edge patch}}$$<p>Brighter lighting adds 20 to every pixel. Which kernel gives a positive response that stays unchanged? Sum the products of corresponding pixel values and kernel weights. Use each kernel as shown, with zero bias.</p>`,
      choices: [
        m([[1, 1, 1], [1, 1, 1], [1, 1, 1]]),
        m([[-1, -1, -1], [0, 0, 0], [1, 1, 1]]),
        m([[1, 0, -1], [1, 0, -1], [1, 0, -1]]),
        m([[0, 0, 0], [0, 1, 0], [0, 0, 0]]),
        m([[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]]),
      ],
      answer: "E",
      explanation: `<p>Unchanged under +20 everywhere requires the kernel weights to <b>sum to zero</b> (B, C, E qualify). Now compute on the patch:</p><ul><li>B (horizontal edge): every column is constant top to bottom → 0, not positive.</li><li>C: each row $40 - 160 = -120$, total $-360$ → negative.</li><li>E: each row $-40 + 160 = 120$, total $360$ → positive ✔</li></ul>`,
    },
    {
      id: 27, topic: "nn",
      stem: `<p>Two strips of five light sensors record brightness readings $P = [0, 2, 0, 2, 0]$ and $Q = [0, 0, 2, 0, 0]$. A filter slides across adjacent pairs. It records the increase in brightness from left to right, using zero if brightness falls. For example, $[0, 2]$ gives 2 and $[2, 0]$ gives 0.</p><p>A classifier sees only one summary of the filter responses. Which statement is correct?</p>`,
      choices: [
        "The maximum response distinguishes the strips because P has two bright spots.",
        "The sum cannot distinguish the strips because their brightest readings are equal.",
        "The maximum is the same for both, but the sum is larger for P because P has two rising edges.",
        "Both summaries distinguish the strips.",
        "Neither summary distinguishes the strips because the same filter is used.",
      ],
      answer: "C",
      explanation: `<p>P responses: $[2, 0, 2, 0]$ → max 2, sum 4.<br>Q responses: $[0, 2, 0, 0]$ → max 2, sum 2.</p><p><b>Key idea:</b> max-pooling answers "is the pattern present?"; sum/average pooling also reflects "how many times?".</p>`,
    },
    {
      id: 28, topic: "linalg",
      stem: `<p>Four sensors form a line, A − B − C − D. Their initial values are $A = 1$, $B = 2$, $C = 4$, and $D = 8$.</p>` + code(`
Repeat twice:
    Copy all current values into old.
    Set each sensor’s new value to the sum of its neighbors’ values in old.
    Replace all values simultaneously.`) + `<p>What is A’s final value when D starts at 8? What would it be if only D’s initial value changed to 16? Give the results in that order.</p>`,
      choices: ["$(2, 2)$", "$(5, 13)$", "$(13, 21)$", "$(5, 5)$", "$(2, 10)$"],
      answer: "D",
      explanation: `<p>Round 1: $A = B = 2$, $B = A + C = 5$, $C = B + D = 10$, $D = C = 4$.<br>Round 2: $A = B = 5$.</p><p>D is 3 hops from A, but information only travels 1 hop per round. After 2 rounds D cannot reach A, so changing D doesn’t matter: $(5, 5)$.</p><p><b>Key idea:</b> this is message passing in a graph neural network — $k$ layers see only $k$ hops away.</p>`,
    },
    {
      id: 29, topic: "linalg",
      stem: `<p>A recycling camera counts red pixels $x$ and blue pixels $y$. Each count is a whole number from 0 to 10. Two encoders store the following results:</p>$$P${mat([["x"], ["y"]])} = ${mat([[1, 1], [1, -1]])}${mat([["x"], ["y"]])} = ${mat([["x+y"], ["x-y"]])}, \\quad Q${mat([["x"], ["y"]])} = ${mat([[1, 1], [2, 2]])}${mat([["x"], ["y"]])} = ${mat([["x+y"], ["2x+2y"]])}.$$<p>A second device receives the two stored numbers and knows which encoder was used. Which encoder lets it recover both original counts for every allowed pair?</p>`,
      choices: ["Only P", "Only Q", "Both P and Q", "Neither P nor Q", "It depends on which count is larger."],
      answer: "A",
      explanation: `<p>P: from $s = x+y$ and $d = x-y$ we get $x = (s+d)/2$, $y = (s-d)/2$ ✔.<br>Q: the second number is just twice the first, so it only reveals $x + y$. E.g. $(1, 2)$ and $(2, 1)$ both encode to $[3, 6]$ ✘.</p><p><b>Key idea:</b> a matrix is invertible (loses no information) when its rows are independent.</p>`,
    },
    {
      id: 30, topic: "linalg",
      stem: `<p>An image-processing system repeatedly applies the same matrix to a feature vector:</p>$$${mat([[2, 1], [1, 2]])}${mat([["x"], ["y"]])} = ${mat([["2x+y"], ["x+2y"]])}.$$<p>It starts with $[2, 0]$. Each output becomes the input for the next application. Which statement remains true after every application?</p>`,
      choices: [
        "The second coordinate stays zero.",
        "The first coordinate is twice the second.",
        "The first coordinate exceeds the second by exactly 2.",
        "The two coordinates add up to 2.",
        "Both coordinates double at every application.",
      ],
      answer: "C",
      explanation: `<p>$[2,0] \\to [4,2] \\to [10,8] \\to [28,26] \\dots$</p><p>In general $(2x + y) - (x + 2y) = x - y$, so the difference never changes: it stays 2.</p><p><b>Key idea:</b> look for an <i>invariant</i>. Here $[1,-1]$ is an eigenvector with eigenvalue 1.</p>`,
    },
    {
      id: 31, topic: "linalg",
      stem: `<p>An avatar editor uses these functions:</p>` + code(`
def stretch(point):
    x, y = point
    return [2 * x, y]

def turn(point):
    x, y = point
    return [-y, x]`) + `<p>For which starting points does <code>turn(stretch(point))</code> equal <code>stretch(turn(point))</code>?</p>`,
      choices: ["Every point", "Every point with $x = 0$", "Only $[0, 0]$", "Every point with $y = 0$", "Every point with $x = y$"],
      answer: "C",
      explanation: `<p>turn(stretch$(x,y)$) $=$ turn$(2x, y) = [-y, 2x]$.<br>stretch(turn$(x,y)$) $=$ stretch$(-y, x) = [-2y, x]$.</p><p>Equal requires $-y = -2y$ (so $y = 0$) and $2x = x$ (so $x = 0$). Only the origin works.</p><p><b>Key idea:</b> transformations (matrices) generally don’t commute — order matters.</p>`,
    },
    {
      id: 32, topic: "data",
      stem: `<p>A sorting robot describes containers by width in centimetres, height in centimetres, whether they have a handle, and whether they have a lid, in that order. For the last two features, 1 means yes and 0 means no.</p>` +
        table(["Feature vector", "Label"], [["$[10, 20, 0, 0]$", "Type R"], ["$[10, 20, 0, 1]$", "Type S"], ["$[30, 40, 1, 0]$", "Type R"], ["$[30, 40, 1, 1]$", "Type S"]]) +
        `<p>Encoder P keeps width, height, and handle. Encoder Q keeps only lid. A classifier receives only the retained features and gives the same label for the same input. What are the highest possible accuracies on these four examples, in the order (P, Q)?</p>`,
      choices: ["$(100\\%, 50\\%)$", "$(100\\%, 100\\%)$", "$(50\\%, 50\\%)$", "$(50\\%, 100\\%)$", "$(0\\%, 100\\%)$"],
      answer: "D",
      explanation: `<p>P sees $[10,20,0]$ twice (once R, once S) and $[30,40,1]$ twice (once R, once S). Identical inputs with different labels → at best 1 of each pair right → 50%.<br>Q sees lid: 0 → R, 1 → S, always. → 100%.</p><p><b>Key idea:</b> more features isn’t better — the <i>right</i> feature is what matters.</p>`,
    },
    {
      id: 33, topic: "eval",
      stem: `<p>A factory tests two detectors on 1,000 parts, including 10 faulty parts.</p>` +
        table(["Detector", "Faulty parts caught", "Good parts wrongly flagged"], [["P", "0", "0"], ["Q", "8", "20"]]) +
        `<p>A missed fault costs 10 points. A false alarm costs 1 point. Which statement is correct?</p>`,
      choices: [
        "P has both higher accuracy and lower cost.",
        "Q has both higher accuracy and lower cost.",
        "P has higher accuracy, but Q has lower cost.",
        "Q has higher accuracy, but P has lower cost.",
        "Both detectors have the same accuracy and cost.",
      ],
      answer: "C",
      explanation: `<p>P: wrong = 10 missed → accuracy 99.0%; cost $= 10 \\times 10 = 100$.<br>Q: wrong = 2 missed + 20 false alarms = 22 → accuracy 97.8%; cost $= 2\\times10 + 20 = 40$.</p><p><b>Key idea:</b> with rare positives, "always say no" gets high accuracy. Choose the metric that reflects the real costs.</p>`,
    },
    {
      id: 34, topic: "genai",
      stem: `<p>An attention system combines three cards. If a card is blocked, its weight is removed and the remaining weights are rescaled to sum to 1.</p>` +
        table(["Card", "Value", "Original weight"], [["P", "6", "1/2"], ["Q", "0", "1/3"], ["R", "6", "1/6"]]) +
        `<p>The code uses the card order P, Q, R.</p>` + code(`
def read(values, weights, blocked):
    total = 0
    weight_sum = 0
    for i in range(len(values)):
        if i != blocked:
            total += weights[i] * values[i]
            weight_sum += weights[i]
    return total / weight_sum`) + `<p>A programmer argues that blocking Q cannot matter because Q’s value is zero. What happens to the output when Q is blocked?</p>`,
      choices: [
        "It stays at 4 because Q contributed zero to the original numerator.",
        "It drops from 4 to 0 because Q’s value is zero.",
        "It rises from 4 to 6 because the remaining weight is shared entirely by cards with value 6.",
        "It rises from 4 to 5 because one of the three cards was removed.",
        "It stays at 6 because both remaining cards have value 6.",
      ],
      answer: "C",
      explanation: `<p>Original: $\\tfrac12\\cdot6 + \\tfrac13\\cdot0 + \\tfrac16\\cdot6 = 3 + 0 + 1 = 4$.<br>Blocked: $(3 + 1) / (\\tfrac12 + \\tfrac16) = 4 / \\tfrac23 = 6$.</p><p>Q contributed nothing to the numerator, but its weight was "diluting" the average. Removing it changes the denominator — this is what attention masking does.</p>`,
    },
    {
      id: 35, topic: "genai",
      stem: `<p>An autoencoder sees two pictures equally often, $P = [1, 0]$ and $Q = [0, 1]$. Here, 0 is black, 1 is white, and $1/2$ is gray. The encoder stores only the sum of the two pixels. The decoder receives only that sum and always gives the same output for the same sum. Which reconstruction minimizes average squared pixel error?</p>`,
      choices: ["$[1, 0]$", "$[0, 1]$", "$[1, 1]$", "$[1/2, 1/2]$", "$[0, 0]$"],
      answer: "D",
      explanation: `<p>Both pictures have sum 1, so the decoder must output one fixed guess for both. The guess minimizing average squared error is the <b>mean</b>: $([1,0] + [0,1])/2 = [\\tfrac12, \\tfrac12]$.</p><p>Check: guessing $[1,0]$ gives errors 0 and 2 (avg 1); $[\\tfrac12,\\tfrac12]$ gives $\\tfrac12$ each time (avg $\\tfrac12$). This is why blurry reconstructions happen when a bottleneck loses information.</p>`,
    },
    {
      id: 36, topic: "nn",
      stem: `<p>A classifier must label $x = 0$ Red, $x = 1$ Blue, and $x = 2$ Red. Its network uses only linear transformations and biases, followed by one threshold decision. Which change allows correct classification of all three inputs?</p>`,
      choices: [
        "Add more linear layers before the same type of threshold.",
        "Train longer on copies of the same examples.",
        "Use the nonlinear feature $|x - 1|$, predicting Blue when it is less than $1/2$.",
        "Double $x$ before the linear layers.",
        "Add the same constant to every input before the linear layers.",
      ],
      answer: "C",
      explanation: `<p>Stacked linear layers are still one linear function, and one threshold on a line can only split it into two halves — it can’t label the middle point differently from both ends. $|x-1|$ gives $1, 0, 1$, and "Blue if $< 1/2$" works perfectly.</p><p><b>Key idea:</b> nonlinearity (like ReLU) is what gives neural networks their power.</p>`,
    },
    {
      id: 37, topic: "genai",
      stem: `<p>A language model generates exactly two words. Its first word is <i>cats</i> with probability 60% or <i>robots</i> with probability 40%.</p>` +
        table(["First word", "P(sleep next)", "P(dance next)"], [["cats", "60%", "40%"], ["robots", "100%", "0%"]]) +
        `<p>Greedy decoding chooses the most probable next word at each step. Which choice gives the greedy output followed by the most probable complete caption?</p>`,
      choices: [
        "<i>cats sleep</i> and <i>robots sleep</i>",
        "<i>cats sleep</i> and <i>cats sleep</i>",
        "<i>robots sleep</i> and <i>robots sleep</i>",
        "<i>cats dance</i> and <i>robots sleep</i>",
        "<i>robots sleep</i> and <i>cats sleep</i>",
      ],
      answer: "A",
      explanation: `<p>Greedy: pick <i>cats</i> (60%), then <i>sleep</i> (60%) → "cats sleep", probability $0.6 \\times 0.6 = 0.36$.<br>Best full caption: "robots sleep" $= 0.4 \\times 1.0 = 0.40$.</p><p><b>Key idea:</b> greedy decoding is not guaranteed to find the most probable sequence; beam search tries to do better.</p>`,
    },
    {
      id: 38, topic: "ethics",
      stem: `<p>An audit examines 1,000 submissions. Ten involved cheating. The AI detector flags 80% of the submissions involving cheating and 10% of the submissions without cheating. Which interpretation is correct?</p>`,
      choices: [
        "80% of flagged submissions involved cheating, so flags establish guilt.",
        "90% of flagged submissions involved cheating, so further review adds little.",
        "Exactly 10% of flagged submissions involved cheating.",
        "Fewer than 10% of flagged submissions involved cheating. A flag should prompt a review of the evidence before any penalty.",
        "The proportion of correct flags cannot be calculated without inspecting the model’s weights.",
      ],
      answer: "D",
      explanation: `<p>True flags: $0.8 \\times 10 = 8$. False flags: $0.1 \\times 990 = 99$. Precision $= 8 / 107 \\approx 7.5\\%$.</p><p><b>Key idea:</b> the base-rate fallacy — when the event is rare, most alarms are false even with a decent detector.</p>`,
    },
    {
      id: 39, topic: "genai",
      stem: `<p>A Transformer uses the final representation at position 2 to predict the word at position 3. In this simplified model, each output is the weighted sum of the three representations from the preceding layer.</p>` +
        table(["", "Position 1", "Position 2", "Position 3"], [["Layer 1 output at position 1", "1/2", "0", "1/2"], ["Layer 1 output at position 2", "0", "1/2", "1/2"], ["Layer 2 output at position 2", "1/2", "1/2", "0"]]) +
        `<p>Which change prevents the original word at position 3 from reaching the prediction while keeping both of Layer 2’s connections shown above?</p>`,
      choices: [
        "Block Layer 1’s connection from original position 3 to position 1 only.",
        "Block Layer 1’s connections from original position 3 to both positions 1 and 2.",
        "Block Layer 1’s connection from original position 3 to position 2 only.",
        "Set the third weight in Layer 2’s row to zero.",
        "Make each row’s weights sum to 1.",
      ],
      answer: "B",
      explanation: `<p>Layer 2 at position 2 reads Layer 1 positions 1 and 2. <i>Both</i> of those already mixed in original position 3 (weight 1/2 each). The word can leak through either path, so both must be blocked. Layer 2’s weight on position 3 is already 0 (D changes nothing).</p><p><b>Key idea:</b> this is why GPT-style models use a <b>causal mask</b> in every layer.</p>`,
    },
    {
      id: 40, topic: "eval",
      stem: `<p>Three classifiers label the same ten photographs as cat or dog. Each gets exactly eight correct. Their predictions are combined by majority vote. What is the smallest possible number the combined system could get correct?</p>`,
      choices: ["6", "7", "8", "9", "10"],
      answer: "B",
      explanation: `<p>There are $3 \\times 2 = 6$ wrong votes in total. The majority is wrong on a photo only if at least 2 classifiers are wrong there, so at most $6 / 2 = 3$ photos can be wrong. Achievable: wrong-pairs (1,2), (1,3), (2,3) on three different photos. Minimum correct $= 10 - 3 = 7$.</p>`,
    },
  ];
})();

