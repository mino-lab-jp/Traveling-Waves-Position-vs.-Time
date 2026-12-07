
let time = 0;
let running = false;

let startButton, resetButton, compareButton;
let timeSlider, positionSlider, speedSlider;

const A = 1;
const wavelength = 4;
const period = 4;
const xmax = 8;
const tmax = 8;

const blue = "#246BB2";
const orange = "#DF7928";
const green = "#15965C";

function setup() {
  createCanvas(1100, 760);
  pixelDensity(1);
  textFont("Arial");

  startButton = createButton("開始");
  startButton.position(35, 695);
  startButton.mousePressed(() => {
    running = !running;
    startButton.html(running ? "停止" : "開始");
  });

  resetButton = createButton("リセット");
  resetButton.position(105, 695);
  resetButton.mousePressed(resetSimulation);

  compareButton = createButton("位相反転を比較");
  compareButton.position(195, 695);
  compareButton.mousePressed(() => {
    resetSimulation();
  });

  timeSlider = createSlider(0, tmax, 0, 0.01);
  timeSlider.position(35, 655);
  timeSlider.style("width", "280px");
  timeSlider.input(() => {
    time = Number(timeSlider.value());
    running = false;
    startButton.html("開始");
  });

  positionSlider = createSlider(0, xmax, 0, 0.01);
  positionSlider.position(400, 655);
  positionSlider.style("width", "280px");

  speedSlider = createSlider(0.1, 2, 0.5, 0.1);
  speedSlider.position(790, 655);
  speedSlider.style("width", "230px");
}

function resetSimulation() {
  time = 0;
  running = false;
  timeSlider.value(0);
  positionSlider.value(0);
  startButton.html("開始");
}

// 右向きの進行波
function wave(x, t) {
  return A * sin(TWO_PI * (
    t / period - x / wavelength
  ));
}

function draw() {
  background(255);

  if (running) {
    time += min(deltaTime, 50) / 1000
      * Number(speedSlider.value());

    if (time >= tmax) {
      time = tmax;
      running = false;
      startButton.html("開始");
    }
    timeSlider.value(time);
  }

  let xp = Number(positionSlider.value());
  let yp = wave(xp, time);

  noStroke();
  fill(25);
  textAlign(CENTER, CENTER);
  textSize(25);
  text("進行波の空間変化と時間変化", width / 2, 25);

  textSize(22);
  text(
    "y(x,t) = A sin [ 2π(t/T − x/λ) ]",
    width / 2, 60
  );

  // 上段：進行波
  drawTravelingWave(80, 185, 950, 75, xp);

  // 下段左：位置を横軸とするグラフ
  drawGraph(
    65, 440, 455, 75,
    xmax, wavelength, "x", "λ",
    x => wave(x, time),
    blue, xp,
    "位置に対する波形（y–x）",
    "時刻 t = " + nf(time, 1, 2) + " s に固定"
  );

  // 下段右：時間を横軸とするグラフ
  drawGraph(
    600, 440, 455, 75,
    tmax, period, "t", "T",
    t => wave(xp, t),
    orange, time,
    "時間に対する振動（y–t）",
    "位置 x = " + nf(xp, 1, 2) + " m に固定"
  );

  // 同じ点の変位を表示
  noStroke();
  fill(green);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(
    "緑の点は同じ変位： y(xₚ,t) = "
      + nf(yp, 1, 3),
    width / 2, 555
  );

  // 位相の説明
  fill(30);
  textSize(16);

  if (abs(time) < 0.001 && abs(xp) < 0.001) {
    fill(blue);
    text("y(x,0) = −A sin(2πx/λ)", 285, 580);

    fill(orange);
    text("y(0,t) = A sin(2πt/T)", 825, 580);

    fill(190, 40, 40);
    textSize(18);
    text(
      "x/λ と t/T を比較すると、波形は上下反転する",
      width / 2, 610
    );
  } else {
    text(
      "位置の増加：位相が減少　　時間の増加：位相が増加",
      width / 2, 590
    );

    textSize(14);
    text(
      "「位相反転を比較」を押すと t = 0、x = 0 に戻ります",
      width / 2, 612
    );
  }

  // 操作部
  stroke(210);
  line(25, 630, 1075, 630);

  noStroke();
  fill(30);
  textAlign(LEFT, CENTER);
  textSize(14);

  text("時刻 t = " + nf(time, 1, 2) + " s", 35, 643);
  text("観測位置 xₚ = " + nf(xp, 1, 2) + " m", 400, 643);
  text("再生速度：" + nf(speedSlider.value(), 1, 1), 790, 643);

  textSize(13);
  text(
    "A = 1    λ = 4 m    T = 4 s    v = λ/T = 1 m/s",
    400, 710
  );
}

// =====================================
// 上段：進行波のアニメーション
// =====================================
function drawTravelingWave(gx, gy, gw, amp, xp) {

  noStroke();
  fill(25);
  textSize(19);
  textAlign(LEFT, CENTER);
  text("右方向に進む波", gx, 98);

  // 波の進行方向
  drawArrow(850, 95, 1000, 95, "#D83C35", 3);

  noStroke();
  fill("#D83C35");
  textSize(15);
  text("進行方向 v", 850, 80);

  drawAxes(gx, gy, gw, amp, xmax,
           wavelength, "x", "λ");

  // 波形
  stroke(blue);
  strokeWeight(3);
  noFill();

  beginShape();
  for (let i = 0; i <= 500; i++) {
    let x = xmax * i / 500;
    vertex(
      gx + gw * x / xmax,
      gy - amp * wave(x, time)
    );
  }
  endShape();

  // 媒質を構成する粒子
  for (let i = 0; i <= 40; i++) {
    let x = xmax * i / 40;
    let px = gx + gw * x / xmax;
    let py = gy - amp * wave(x, time);

    noStroke();
    fill(blue);
    circle(px, py, 6);
  }

  // 観測点P
  let px = gx + gw * xp / xmax;
  let py = gy - amp * wave(xp, time);

  dashedLine(px, gy - amp - 12,
             px, gy + amp + 12, green);

  stroke(green);
  strokeWeight(2);
  line(px, gy, px, py);

  fill(green);
  stroke(255);
  strokeWeight(1.5);
  circle(px, py, 13);

  noStroke();
  fill(green);
  textSize(17);
  textAlign(LEFT, CENTER);
  text("P", px + 10, py - 12);

  // 波長を示す
  let yy = gy + amp + 40;

  drawArrow(gx, yy, gx + gw / 2, yy, blue, 1.5);
  drawArrow(gx + gw / 2, yy, gx, yy, blue, 1.5);

  noStroke();
  fill(blue);
  textAlign(CENTER, CENTER);
  textSize(15);
  text("波長 λ", gx + gw+100 / 4, yy + 14);
}

// =====================================
// 下段：2種類のグラフ
// =====================================
function drawGraph(
  gx, gy, gw, amp,
  maxValue, unit, axisName, unitName,
  func, col, selected,
  heading, subheading
) {

  // グラフタイトル
  noStroke();
  fill(col);
  textAlign(CENTER, CENTER);
  textSize(20);
  text(heading, gx + gw / 2, gy - amp - 55);

  fill(60);
  textSize(15);
  text(subheading, gx + gw / 2, gy - amp - 30);

  drawAxes(
    gx, gy, gw, amp,
    maxValue, unit, axisName, unitName
  );

  // 波形
  stroke(col);
  strokeWeight(3);
  noFill();

  beginShape();
  for (let i = 0; i <= 400; i++) {
    let u = maxValue * i / 400;

    vertex(
      gx + gw * u / maxValue,
      gy - amp * func(u)
    );
  }
  endShape();

  // 現在の位置または時刻
  let px = gx + gw * selected / maxValue;
  let py = gy - amp * func(selected);

  dashedLine(px, gy - amp - 5,
             px, gy + amp + 5, green);

  stroke(green);
  strokeWeight(2);
  line(px, gy, px, py);

  fill(green);
  stroke(255);
  strokeWeight(1.5);
  circle(px, py, 12);
}

// =====================================
// グラフの座標軸
// =====================================
function drawAxes(
  gx, gy, gw, amp,
  maxValue, unit, axisName, unitName
) {

  // 振幅の補助線
  dashedLine(gx, gy - amp,
             gx + gw, gy - amp, "#CCCCCC");

  dashedLine(gx, gy + amp,
             gx + gw, gy + amp, "#CCCCCC");

  // 1/4周期・1/4波長ごとの補助線
  for (let u = unit / 4; u <= maxValue; u += unit / 4) {
    let px = gx + gw * u / maxValue;

    stroke(230);
    strokeWeight(1);
    line(px, gy - amp, px, gy + amp);
  }

  // 横軸と縦軸
  drawArrow(gx - 8, gy, gx + gw + 13, gy, "#222222", 1.5);

  drawArrow(
    gx, gy + amp + 12,
    gx, gy - amp - 17,
    "#222222", 1.5
  );

  noStroke();
  fill(25);
  textSize(13);
  textAlign(RIGHT, CENTER);

  text("A", gx - 9, gy - amp);
  text("0", gx - 9, gy + 8);
  text("−A", gx - 9, gy + amp);

  textAlign(CENTER, CENTER);
  text("y", gx - 10, gy - amp - 20);
  text(axisName, gx + gw + 15, gy - 14);

  let labels = [
    "0", unitName + "/4", unitName + "/2",
    "3" + unitName + "/4", unitName,
    "5" + unitName + "/4", "3" + unitName + "/2",
    "7" + unitName + "/4", "2" + unitName
  ];

  for (let i = 1; i <= 8; i++) {
    let px = gx + gw * (unit * i / 4) / maxValue;

    stroke(30);
    strokeWeight(1);
    line(px, gy - 4, px, gy + 4);

    noStroke();
    fill(40);
    textSize(12);
    text(labels[i], px, gy + amp + 17);
  }
}

// =====================================
// 矢印
// =====================================
function drawArrow(x1, y1, x2, y2, col, sw) {
  stroke(col);
  strokeWeight(sw);
  line(x1, y1, x2, y2);

  let angle = atan2(y2 - y1, x2 - x1);
  let len = 8;

  push();
  translate(x2, y2);
  rotate(angle);
  line(0, 0, -len, -len * 0.45);
  line(0, 0, -len, len * 0.45);
  pop();
}

// =====================================
// 破線
// =====================================
function dashedLine(x1, y1, x2, y2, col) {
  push();
  stroke(col);
  strokeWeight(1.3);
  drawingContext.setLineDash([5, 5]);
  line(x1, y1, x2, y2);
  drawingContext.setLineDash([]);
  pop();
}
