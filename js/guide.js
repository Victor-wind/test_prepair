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
    </ul>`,
  nn: `
    <ul>
      <li><b>Artificial neuron:</b> weighted sum + bias, then an activation. <b>ReLU</b> is $\\max(0, z)$: it never outputs negatives, and it is "flat" (insensitive) for negative inputs.</li>
      <li><b>Nonlinearity is essential:</b> stacking linear layers is still one linear function.</li>
      <li><b>Residual connections</b> compute $\\mathbf{x} + F(\\mathbf{x})$. If $F$ outputs $\\mathbf{0}$, the block passes its input through unchanged.</li>
      <li><b>Convolution:</b> slide a small kernel over the image and sum the products. If the kernel weights <i>sum to zero</i>, adding the same brightness everywhere doesn't change the response. Edge detectors like $\\begin{bmatrix}-1&0&1\\end{bmatrix}$ respond to dark→bright changes.</li>
      <li><b>Pooling:</b> <i>max</i> asks "is the pattern present?". <i>Sum/average</i> also counts how often it appears.</li>
      <li><b>Gates (LSTM/GRU):</b> new memory = keep·old + write·candidate. When write = 0, the candidate is ignored completely.</li>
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
    </ul>`,
  train: `
    <ul>
      <li><b>Gradient descent:</b> nudge each weight in the direction that reduces the error. For a prediction $wx$ with squared error, the correct update is $w \\leftarrow w + \\eta\\,(\\text{target} - wx)\\,x$. Forgetting the $x$ can push the weight the wrong way when $x &lt; 0$.</li>
      <li><b>Learning rate $\\eta$:</b> controls the step size. Too big overshoots, too small is slow.</li>
      <li><b>Mini-batches:</b> each update uses the <i>mean</i> signal over the batch. An unbalanced batch (all one class) can push the weights the wrong way, which is why data is shuffled.</li>
      <li><b>Prediction must not change the model:</b> after training, weights should be frozen while you predict.</li>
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
    </ul>`,
  code: `
    <ul>
      <li><b>Trace line by line</b> and write down every variable's value after each step.</li>
      <li><b>Lists are mutable and shared:</b> a function that changes <code>weights[0]</code> changes the caller's list too.</li>
      <li><b>2D indexing:</b> <code>image[r][c]</code> is row <code>r</code>, column <code>c</code>. To transpose, new row <code>c</code> collects <code>image[r][c]</code> for every <code>r</code>.</li>
      <li><b><code>range(n)</code></b> gives <code>0 … n-1</code>. Watch for off-by-one errors.</li>
      <li><b><code>max(0, x)</code></b> is ReLU, and <code>**</code> is exponentiation.</li>
    </ul>`,
  genai: `
    <ul>
      <li><b>Diffusion models</b> learn to predict the noise that was added to an image. The program knows the noise it added, so the targets are free (self-supervised).</li>
      <li><b>Autoencoders</b> compress, then reconstruct. If the bottleneck can't tell two inputs apart, the best guess under squared error is their <i>average</i>, which is why reconstructions look blurry.</li>
      <li><b>Attention</b> is a weighted average of values. Masking a token removes its weight and renormalizes the rest, so it can change the output even if that token's value is 0.</li>
      <li><b>Causal masking:</b> a token can leak through <i>any</i> path in earlier layers. Block it in every layer.</li>
      <li><b>Decoding:</b> greedy picks the most likely next word each step, but that is not always the most likely full sentence. Multiply the probabilities along the path to compare.</li>
    </ul>`,
  ethics: `
    <ul>
      <li><b>Informed consent:</b> explain how data will be used <i>before</i> collecting it, make participation opt-in, and give people who decline the same treatment.</li>
      <li><b>Fairness:</b> report performance <b>for each group separately</b>. An overall average can hide a large gap for a small group. Fix the gap with more representative data and check it on fresh test data.</li>
      <li><b>Base-rate fallacy:</b> a detector that catches 80% of rare cheating cases can still be wrong for most flags. A flag should start a human review, never decide a penalty by itself.</li>
    </ul>`,
};
