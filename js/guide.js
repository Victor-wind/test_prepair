// Official USA-J-AIO junior syllabus: [area, [[item, topic key of the guide section that covers it], ...]].
window.SYLLABUS = [
  ["AI ethics and alignment", [
    ["Use AI responsibly: privacy, fairness, others' rights", "ethics"],
    ["Align AI with human intentions and values; prevent harm", "ethics"],
  ]],
  ["Mathematical foundations", [
    ["Linear algebra: matrix multiplication, inner products", "linalg"],
    ["Probability and statistics: mean, variance", "linalg"],
  ]],
  ["Basic coding", [
    ["Read and trace simple Python (no writing required)", "code"],
    ["Read pseudocode and explain its logic", "code"],
  ]],
  ["Machine learning", [
    ["Linear & logistic regression, SVMs, decision trees, kNN, ensembles", "ml"],
    ["Bias-variance tradeoff, cross-validation", "eval"],
    ["Loss functions", "train"],
    ["Unsupervised: k-means, PCA", "ml"],
  ]],
  ["Deep learning", [
    ["Multilayer perceptrons", "nn"],
    ["Transformers, large language models", "genai"],
    ["Computer vision", "nn"],
    ["Generative AI", "genai"],
  ]],
];

// Study-guide notes for each topic. HTML with KaTeX math ($...$).
window.GUIDE = {
  data: `
    <p>Computers learn from numbers, so every input (an image, a song, a container) must be turned into a <b>feature vector</b>.</p>
    <ul>
      <li><b>Fixed order:</b> position $i$ always means the same feature. Binary features use 1 = yes, 0 = no.</li>
      <li><b>Proportions vs amounts:</b> $[1,0,2,1,3]$ and $[2,0,4,2,6]$ have the same proportions because one is a multiple of the other. Adding a constant changes proportions.</li>
      <li><b>Feature scale matters:</b> distance-based methods (k-NN, k-means) are dominated by features with large units. Normalize features before computing distances.</li>
      <li><b>Information content:</b> if two examples with <i>different</i> labels have <i>identical</i> features, no classifier can get both right. The <i>right</i> feature beats <i>more</i> features.</li>
    </ul>`,
  ml: `
    <ul>
      <li><b>Supervised</b> learning uses labeled examples (input → correct answer).</li>
      <li><b>Unsupervised</b> learning has no labels and finds structure such as clusters.</li>
      <li><b>Reinforcement</b> learning has an agent take actions and learn from rewards.</li>
      <li><b>Regression</b> predicts a number (minutes, price). <b>Classification</b> predicts a category (crowded/not, cat/dog), even if you store it as 0/1.</li>
      <li><b>Decision trees</b> ask one question per node. A feature only matters on the branches where it is tested.</li>
      <li><b>k-nearest neighbors</b> takes a majority vote of the $k$ closest training examples. Different $k$ can give different answers. Choose $k$ using validation data, never a single example.</li>
      <li><b>Linear models can't do everything:</b> one threshold on a line splits it into two parts, so "Red, Blue, Red" needs a nonlinear feature.</li>
    </ul>
    <h3>Supervised models to know</h3>
    <ul>
      <li><b>Linear regression:</b> predicts $\\hat y = w_1x_1 + \\dots + w_dx_d + b$ and picks the weights that minimize the squared error. Each weight is how much $\\hat y$ changes when that feature goes up by 1 and the others stay fixed.</li>
      <li><b>Logistic regression</b> is a <i>classifier</i>, despite its name. It computes a linear score $z = \\mathbf{w}\\cdot\\mathbf{x} + b$, then squashes it with the sigmoid $\\sigma(z) = \\frac{1}{1+e^{-z}}$ into a probability. $z = 0$ gives $0.5$, so the decision boundary $\\mathbf{w}\\cdot\\mathbf{x} + b = 0$ is a straight line (plane).</li>
      <li><b>Support vector machine (SVM):</b> also a linear boundary, but chosen to leave the widest possible <b>margin</b> to the closest points of each class. Only those closest points (the <b>support vectors</b>) decide the boundary: moving a far-away point changes nothing. A <i>kernel</i> lets an SVM draw curved boundaries.</li>
      <li><b>Decision trees</b> split on one feature per node and choose the split that makes the groups <i>purest</i> (most one class). A very deep tree can memorize the training data.</li>
      <li><b>k-NN</b> has no training step: it stores the data and does all the work at prediction time. Small $k$ is jumpy (low bias, high variance); large $k$ is smooth (high bias, low variance).</li>
      <li><b>Ensembles</b> combine many models. <b>Bagging</b> trains models on random resamples of the data and votes or averages (a <b>random forest</b> is bagged trees that also use random feature subsets); it mainly reduces <i>variance</i>. <b>Boosting</b> trains models one after another, each focusing on the examples the previous ones got wrong; it mainly reduces <i>bias</i>.</li>
    </ul>
    <h3>Unsupervised learning</h3>
    <ul>
      <li><b>k-means:</b> pick $k$ centers. Then repeat: (1) assign each point to its nearest center, (2) move each center to the <i>mean</i> of its points. Stop when the assignments stop changing. The result depends on the starting centers, and you must choose $k$ yourself. Like k-NN, it needs features on comparable scales.</li>
      <li><b>Principal component analysis (PCA):</b> finds the directions along which the data varies the most. The first principal component is the direction of greatest variance, and the next ones are perpendicular to it. Keeping only the top few components compresses the data (dimensionality reduction) while losing as little spread as possible. Center the data (subtract the mean) first.</li>
    </ul>`,
  nn: `
    <h3>Multilayer perceptron (MLP)</h3>
    <ul>
      <li>An MLP stacks <b>fully connected layers</b>: $\\mathbf{h} = \\text{ReLU}(W_1\\mathbf{x} + \\mathbf{b}_1)$, then $\\hat{\\mathbf{y}} = W_2\\mathbf{h} + \\mathbf{b}_2$. Compute the forward pass one layer at a time.</li>
      <li><b>Parameter count:</b> a layer from $n$ inputs to $m$ outputs has $n\\cdot m$ weights plus $m$ biases.</li>
      <li><b>Softmax</b> turns output scores into probabilities: $p_i = \\frac{e^{z_i}}{\\sum_j e^{z_j}}$. Adding the same number to every score changes nothing; the largest score always gets the largest probability.</li>
      <li><b>Backpropagation</b> uses the chain rule to find how much each weight contributed to the loss, from the last layer back to the first.</li>
    </ul>
    <h3>Building blocks and computer vision</h3>
    <ul>
      <li><b>Artificial neuron:</b> weighted sum + bias, then an activation. <b>ReLU</b> is $\\max(0, z)$: it never outputs negatives, and it is "flat" (insensitive) for negative inputs.</li>
      <li><b>Nonlinearity is essential:</b> stacking linear layers is still one linear function.</li>
      <li><b>Residual connections</b> compute $\\mathbf{x} + F(\\mathbf{x})$. If $F$ outputs $\\mathbf{0}$, the block passes its input through unchanged.</li>
      <li><b>Convolution:</b> slide a small kernel over the image and sum the products. If the kernel weights <i>sum to zero</i>, adding the same brightness everywhere doesn't change the response. Edge detectors like $\\begin{bmatrix}-1&0&1\\end{bmatrix}$ respond to dark→bright changes.</li>
      <li><b>Pooling:</b> <i>max</i> asks "is the pattern present?". <i>Sum/average</i> also counts how often it appears.</li>
      <li><b>Gates (LSTM/GRU):</b> new memory = keep·old + write·candidate. When write = 0, the candidate is ignored completely.</li>
      <li><b>CNNs for vision:</b> early layers find edges and textures, later layers find parts and whole objects. The same kernel is reused at every position (<b>weight sharing</b>), which is why a CNN needs far fewer weights than an MLP on raw pixels and recognizes a pattern wherever it appears.</li>
      <li><b>Output size:</b> a $k\\times k$ kernel on an $n\\times n$ image (no padding, stride 1) gives an $(n-k+1)\\times(n-k+1)$ output.</li>
      <li><b>Vision tasks:</b> <i>classification</i> (one label per image), <i>object detection</i> (a box and label for each object), <i>segmentation</i> (a label for every pixel).</li>
      <li><b>Data augmentation:</b> flips, crops and small rotations make extra training images, but only if the change doesn't alter the correct label (flipping a "6" makes it look like a "9").</li>
    </ul>`,
  linalg: `
    <ul>
      <li><b>Matrix × vector:</b> each output is a row of the matrix dotted with the vector. Row $i$ produces output $i$, and column $j$ multiplies input $j$. If the <i>inputs</i> are reordered, reorder the <i>columns</i>.</li>
      <li><b>Matrix product $UV$:</b> entry $(i,j)$ is row $i$ of $U$ · column $j$ of $V$. Identical columns in $V$ always give identical scores.</li>
      <li><b>Span:</b> two 2D vectors reach every point in the plane if and only if neither is a multiple of the other (linearly independent).</li>
      <li><b>Invertibility:</b> an encoding can be undone only if no two inputs map to the same output. $\\begin{bmatrix}1&1\\\\2&2\\end{bmatrix}$ loses information because its rows are dependent.</li>
      <li><b>Invariants:</b> when a matrix is applied repeatedly, look for a quantity that never changes, like $x - y$ for $\\begin{bmatrix}2&1\\\\1&2\\end{bmatrix}$.</li>
      <li><b>Order matters:</b> in general $AB \\ne BA$. Test with a concrete point.</li>
      <li><b>Message passing on graphs:</b> after $k$ rounds, a node only "hears" from nodes within $k$ hops.</li>
      <li><b>Inner (dot) product:</b> $\\mathbf{a}\\cdot\\mathbf{b} = a_1b_1 + \\dots + a_nb_n$. It is positive when the vectors point roughly the same way, $0$ when they are perpendicular, and negative when they point apart. <b>Length:</b> $\\lVert\\mathbf{a}\\rVert = \\sqrt{\\mathbf{a}\\cdot\\mathbf{a}}$. <b>Cosine similarity</b> $\\frac{\\mathbf{a}\\cdot\\mathbf{b}}{\\lVert\\mathbf{a}\\rVert\\,\\lVert\\mathbf{b}\\rVert}$ ignores length and compares only direction.</li>
      <li><b>Shapes:</b> an $m\\times n$ matrix times an $n\\times p$ matrix gives $m\\times p$. The inner sizes must match.</li>
    </ul>
    <h3>Probability and statistics</h3>
    <ul>
      <li><b>Mean:</b> $\\bar x = \\frac{1}{n}\\sum x_i$. <b>Variance:</b> the average squared distance from the mean, $\\frac{1}{n}\\sum (x_i - \\bar x)^2$. <b>Standard deviation</b> is its square root and has the same units as the data. Example: $2, 4, 6$ has mean $4$ and variance $\\frac{4+0+4}{3} = \\frac{8}{3}$.</li>
      <li><b>Shifting and scaling:</b> adding $c$ to every value adds $c$ to the mean and leaves the variance unchanged. Multiplying every value by $a$ multiplies the mean by $a$ and the variance by $a^2$.</li>
      <li><b>Median</b> is robust to outliers; the mean is pulled toward them.</li>
      <li><b>Probability rules:</b> $P(\\text{not }A) = 1 - P(A)$. For independent events, $P(A\\text{ and }B) = P(A)\\,P(B)$. <b>Expected value</b> = $\\sum$ value × probability.</li>
      <li><b>Conditional probability:</b> $P(A\\mid B) = \\frac{P(A\\text{ and }B)}{P(B)}$. $P(\\text{flag}\\mid\\text{cheat})$ is not the same as $P(\\text{cheat}\\mid\\text{flag})$. Count with a table of 1000 imaginary people when in doubt.</li>
    </ul>`,
  train: `
    <ul>
      <li><b>Gradient descent:</b> nudge each weight in the direction that reduces the error. For a prediction $wx$ with squared error, the correct update is $w \\leftarrow w + \\eta\\,(\\text{target} - wx)\\,x$. Forgetting the $x$ can push the weight the wrong way when $x &lt; 0$.</li>
      <li><b>Learning rate $\\eta$:</b> controls the step size. Too big overshoots, too small is slow.</li>
      <li><b>Mini-batches:</b> each update uses the <i>mean</i> signal over the batch. An unbalanced batch (all one class) can push the weights the wrong way, which is why data is shuffled.</li>
      <li><b>Prediction must not change the model:</b> after training, weights should be frozen while you predict.</li>
    </ul>
    <h3>Loss functions</h3>
    <ul>
      <li>A <b>loss</b> measures how wrong one prediction is. Training minimizes the average loss over the training set.</li>
      <li><b>Mean squared error</b> $(y - \\hat y)^2$ for regression: big misses cost a lot. <b>Mean absolute error</b> $|y - \\hat y|$ treats all misses proportionally and is less sensitive to outliers.</li>
      <li><b>Cross-entropy (log loss)</b> $-\\log p$, where $p$ is the probability the model gave the <i>correct</i> class. $p = 1$ costs $0$; a confident wrong answer ($p$ near $0$) costs a lot.</li>
      <li><b>Regularization</b> adds a penalty for large weights (e.g. $\\lambda\\sum w_i^2$), which pushes the model toward simpler fits and reduces overfitting.</li>
    </ul>`,
  eval: `
    <ul>
      <li><b>Train / validation / test:</b> train on training data, pick settings with validation data, and report once on an untouched test set. The validation score is optimistic after you use it to choose.</li>
      <li><b>Data leakage:</b> features must use only information available at prediction time. A running average up to day $t$ is fine; an average over the whole dataset is leakage.</li>
      <li><b>Split by group:</b> to test on <i>new</i> objects or people, keep whole objects out of training. Random frame splits leak near-duplicates.</li>
      <li><b>Absolute vs squared error:</b> squared error punishes big misses more. Errors of 0, 0, 6 tie with 2, 2, 2 on absolute error but lose on squared error.</li>
      <li><b>Thresholds:</b> lowering a threshold flags more items. It catches more positives but also raises more false alarms. The model's scores don't change.</li>
      <li><b>Accuracy can mislead</b> when positives are rare. Weigh the real costs of misses vs false alarms.</li>
      <li><b>Precision and base rates:</b> precision = true flags / all flags. With rare events, most flags can be false.</li>
      <li><b>Ensembles:</b> a majority vote of 3 models is wrong only where at least 2 are wrong. Count the wrong votes to bound the result.</li>
    </ul>
    <h3>Bias-variance tradeoff and cross-validation</h3>
    <ul>
      <li><b>Underfitting (high bias):</b> the model is too simple, so training and validation errors are both high. <b>Overfitting (high variance):</b> the model memorizes noise, so the training error is low but the validation error is much higher.</li>
      <li>Making a model more flexible (deeper tree, smaller $k$ in k-NN, more features) lowers bias but raises variance. The best model sits in between. More training data mainly helps against variance.</li>
      <li><b>k-fold cross-validation:</b> split the data into $k$ folds. Train $k$ times, each time holding out a different fold for validation, then average the $k$ scores. Every example is used for validation exactly once, which gives a more reliable estimate than a single split. The test set still stays out of it.</li>
      <li><b>Confusion matrix:</b> TP, FP, FN, TN. Precision $=\\frac{TP}{TP+FP}$, recall $=\\frac{TP}{TP+FN}$, accuracy $=\\frac{TP+TN}{\\text{all}}$.</li>
    </ul>`,
  code: `
    <ul>
      <li><b>Trace line by line</b> and write down every variable's value after each step.</li>
      <li><b>Lists are mutable and shared:</b> a function that changes <code>weights[0]</code> changes the caller's list too.</li>
      <li><b>2D indexing:</b> <code>image[r][c]</code> is row <code>r</code>, column <code>c</code>. To transpose, new row <code>c</code> collects <code>image[r][c]</code> for every <code>r</code>.</li>
      <li><b><code>range(n)</code></b> gives <code>0 … n-1</code>. Watch for off-by-one errors.</li>
      <li><b><code>max(0, x)</code></b> is ReLU, and <code>**</code> is exponentiation.</li>
      <li><b>Python details:</b> <code>//</code> is integer division and <code>%</code> is remainder. <code>a[-1]</code> is the last item, and <code>a[1:3]</code> is items 1 and 2 (the end is excluded). <code>for i, x in enumerate(a)</code> gives index and value; <code>zip(a, b)</code> pairs items up.</li>
    </ul>
    <h3>Reading pseudocode</h3>
    <ul>
      <li>Pseudocode is not real Python. Expect <code>←</code> or <code>:=</code> for assignment, <code>for i = 1 to n</code> (often <i>including</i> $n$ and starting at 1), and indentation or <code>end</code> to close blocks.</li>
      <li>To explain what it does, run it on a tiny input (2–3 items) and then name the pattern: running total, keeping the best so far, counting, or a repeat-until-no-change loop (like k-means or gradient descent).</li>
      <li>Check the stopping condition: when does the loop end, and could it run forever?</li>
    </ul>`,
  genai: `
    <ul>
      <li><b>Diffusion models</b> learn to predict the noise that was added to an image. The program knows the noise it added, so the targets are free (self-supervised).</li>
      <li><b>Autoencoders</b> compress, then reconstruct. If the bottleneck can't tell two inputs apart, the best guess under squared error is their <i>average</i>, which is why reconstructions look blurry.</li>
      <li><b>Attention</b> is a weighted average of values. Masking a token removes its weight and renormalizes the rest, so it can change the output even if that token's value is 0.</li>
      <li><b>Causal masking:</b> a token can leak through <i>any</i> path in earlier layers. Block it in every layer.</li>
      <li><b>Decoding:</b> greedy picks the most likely next word each step, but that is not always the most likely full sentence. Multiply the probabilities along the path to compare.</li>
    </ul>
    <h3>Transformers</h3>
    <ul>
      <li>Text is split into <b>tokens</b>. Each token becomes an <b>embedding</b> vector, and a <b>positional encoding</b> is added because attention by itself ignores word order.</li>
      <li><b>Self-attention:</b> each token makes a query $\\mathbf{q}$, a key $\\mathbf{k}$ and a value $\\mathbf{v}$. The score between tokens $i$ and $j$ is $\\mathbf{q}_i\\cdot\\mathbf{k}_j$ (scaled by $\\sqrt{d}$). A softmax turns the scores into weights, and the output is the weighted average of the values.</li>
      <li>A transformer block = attention + a small MLP applied to each token, with residual connections. Attention compares every pair of tokens, so its cost grows with the square of the sequence length.</li>
    </ul>
    <h3>Large language models</h3>
    <ul>
      <li><b>Pretraining:</b> learn to predict the next token on huge amounts of text (self-supervised: the next word is the free label). Then <b>fine-tuning</b> and <b>RLHF</b> (learning from human preference ratings) make it a helpful assistant.</li>
      <li><b>Generation</b> repeats: predict a probability for every possible next token, pick one, append it, repeat. <b>Temperature</b> controls randomness: low is nearly greedy, high is more varied.</li>
      <li>The <b>context window</b> limits how many tokens the model sees at once. LLMs can <b>hallucinate</b>: produce fluent text that is false, because they are trained to be plausible, not to check facts.</li>
    </ul>
    <h3>Other generative models</h3>
    <ul>
      <li><b>GANs:</b> a <i>generator</i> makes fakes and a <i>discriminator</i> tries to tell fake from real; each trains against the other.</li>
      <li><b>Generative vs discriminative:</b> a classifier learns to tell classes apart; a generative model learns what the data itself looks like, so it can make new samples.</li>
    </ul>`,
  ethics: `
    <ul>
      <li><b>Informed consent:</b> explain how data will be used <i>before</i> collecting it, make participation opt-in, and give people who decline the same treatment.</li>
      <li><b>Fairness:</b> report performance <b>for each group separately</b>. An overall average can hide a large gap for a small group. Fix the gap with more representative data and check it on fresh test data.</li>
      <li><b>Base-rate fallacy:</b> a detector that catches 80% of rare cheating cases can still be wrong for most flags. A flag should start a human review, never decide a penalty by itself.</li>
      <li><b>Privacy:</b> collect only the data you need, remove names and IDs, and remember that "anonymous" data can often be re-identified by combining fields (zip code + birthday + gender). Models can memorize and leak training data.</li>
      <li><b>Others' rights:</b> respect copyright and consent when using people's text, images or voices. Label AI-generated content and don't use AI to impersonate real people.</li>
      <li><b>Transparency and accountability:</b> people affected by an AI decision should be able to learn why and to appeal to a human.</li>
    </ul>
    <h3>Alignment</h3>
    <ul>
      <li><b>Alignment</b> means making an AI system pursue what its designers and users actually <i>intend</i>, in line with human values, not just the literal objective it was given.</li>
      <li><b>Specification gaming / reward hacking:</b> an AI optimizes the measurable proxy instead of the real goal. A cleaning robot rewarded for "no visible mess" may learn to cover its camera. Fix the objective, and test for unintended shortcuts.</li>
      <li><b>Safeguards:</b> human feedback (RLHF), red-teaming (deliberately trying to make the system misbehave), refusing harmful requests, human oversight for high-stakes actions, and monitoring after deployment.</li>
    </ul>`,
};
