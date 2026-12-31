// Project cards and case-study modals. Content follows the CV and the
// earlier case-study pages. Figures are drawn from the reported numbers
// (charts) or from the method steps (method index); nothing is invented.

var projectFigures = (() => {
  const W = 400;
  const H = 250;
  const svg = (body) =>
    `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-hidden="true">${body}</svg>`;
  const title = (text, sub) =>
    `<text class="fig-title" x="28" y="34">${text}</text>` +
    (sub ? `<text class="fig-sub" x="28" y="50">${sub}</text>` : "");

  // Horizontal bars on a 0–1 scale with labelled values.
  function bars({ heading, sub, rows }) {
    const x0 = 128;
    const span = 236;
    const top = 76;
    const gap = 46;
    let body = title(heading, sub);
    [0, 0.25, 0.5, 0.75, 1].forEach((tick) => {
      const x = x0 + span * tick;
      body += `<line class="fig-rule" x1="${x}" y1="${top - 10}" x2="${x}" y2="${top + gap * rows.length - 14}"/>`;
      body += `<text class="fig-tick" x="${x}" y="${top + gap * rows.length}" text-anchor="middle">${tick}</text>`;
    });
    rows.forEach(([label, value, strong, shown], i) => {
      const y = top + i * gap;
      body += `<text class="fig-label" x="28" y="${y + 15}">${label}</text>`;
      body += `<rect class="${strong ? "fig-bar-strong" : "fig-bar"}" x="${x0}" y="${y + 2}" width="${span * value}" height="18"/>`;
      body += `<text class="fig-value" x="${x0 + span * value - 6}" y="${y + 15}" text-anchor="end">${shown || value.toFixed(3)}</text>`;
    });
    return svg(body);
  }

  // Lollipops on a zoomed scale, so close metrics stay readable.
  function lollipops({ heading, sub, rows, min, max }) {
    const x0 = 128;
    const span = 236;
    const top = 84;
    const gap = 40;
    const at = (value) => x0 + ((value - min) / (max - min)) * span;
    let body = title(heading, sub);
    for (let tick = min; tick <= max + 1e-9; tick += 0.1) {
      const x = at(tick);
      body += `<line class="fig-rule" x1="${x}" y1="${top - 14}" x2="${x}" y2="${top + gap * (rows.length - 1) + 12}"/>`;
      body += `<text class="fig-tick" x="${x}" y="${top + gap * (rows.length - 1) + 30}" text-anchor="middle">${tick.toFixed(1)}</text>`;
    }
    rows.forEach(([label, value, strong], i) => {
      const y = top + i * gap;
      body += `<text class="fig-label" x="28" y="${y + 4}">${label}</text>`;
      body += `<line class="fig-stem" x1="${x0}" y1="${y}" x2="${at(value)}" y2="${y}"/>`;
      body += `<circle class="${strong ? "fig-dot-strong" : "fig-dot"}" cx="${at(value)}" cy="${y}" r="${strong ? 7 : 5.5}"/>`;
      body += `<text class="fig-value" x="${at(value) + 12}" y="${y + 4}">${value.toFixed(3)}</text>`;
    });
    return svg(body);
  }

  // Before/after slope chart.
  function slope({ heading, sub, left, right, rows, max }) {
    const xl = 120;
    const xr = 300;
    const top = 70;
    const bottom = 214;
    const at = (value) => bottom - (value / max) * (bottom - top);
    let body = title(heading, sub);
    body += `<line class="fig-axis" x1="${xl}" y1="${top - 6}" x2="${xl}" y2="${bottom}"/>`;
    body += `<line class="fig-axis" x1="${xr}" y1="${top - 6}" x2="${xr}" y2="${bottom}"/>`;
    body += `<text class="fig-tick" x="${xl}" y="${bottom + 18}" text-anchor="middle">${left}</text>`;
    body += `<text class="fig-tick" x="${xr}" y="${bottom + 18}" text-anchor="middle">${right}</text>`;
    rows.forEach(([label, from, to, strong]) => {
      const cls = strong ? "strong" : "soft";
      body += `<line class="fig-slope-${cls}" x1="${xl}" y1="${at(from)}" x2="${xr}" y2="${at(to)}"/>`;
      body += `<circle class="fig-dot${strong ? "-strong" : ""}" cx="${xl}" cy="${at(from)}" r="4.5"/>`;
      body += `<circle class="fig-dot${strong ? "-strong" : ""}" cx="${xr}" cy="${at(to)}" r="5.5"/>`;
      body += `<text class="fig-value" x="${xl - 10}" y="${at(from) + 4}" text-anchor="end">${from}</text>`;
      body += `<text class="fig-value" x="${xr + 10}" y="${at(to) + 4}">${to}</text>`;
      body += `<text class="fig-label" x="${xr + 50}" y="${at(to) + 4}">${label}</text>`;
    });
    return svg(body);
  }

  // Method index: numbered steps with dotted leaders, like a notebook contents page.
  function methodIndex({ heading, sub, steps, result }) {
    const top = 72;
    const gap = steps.length > 5 ? 22 : 25;
    let body = title(heading, sub);
    steps.forEach(([step, note], i) => {
      const y = top + i * gap;
      body += `<text class="fig-num" x="28" y="${y}">${String(i + 1).padStart(2, "0")}</text>`;
      body += `<text class="fig-step" x="56" y="${y}">${step}</text>`;
      body += `<line class="fig-leader" x1="${70 + step.length * 6.4}" y1="${y - 3}" x2="${364 - note.length * 6.1}" y2="${y - 3}"/>`;
      body += `<text class="fig-note" x="372" y="${y}" text-anchor="end">${note}</text>`;
    });
    const y = top + steps.length * gap + 8;
    body += `<line class="fig-axis" x1="28" y1="${y}" x2="372" y2="${y}"/>`;
    body += `<text class="fig-result" x="28" y="${y + 26}">${result}</text>`;
    return svg(body);
  }

  return {
    "sentinel2": {
      note: "method outline",
      svg: methodIndex({
        heading: "SENTINEL-2 · CHANGE DETECTION",
        steps: [
          ["Match events","317 events"],
          ["Pair scenes","before / after"],
          ["Extract tiles","256 × 256"],
          ["Label changes","two sources"],
          ["Split dataset","by event"],
        ],
        result: "3,850 image pairs · 10 m per pixel",
      }),
    },
    "wiener-hunt": {
      note: "method outline",
      svg: methodIndex({
        heading: "WIENER–HUNT · RESTORATION",
        steps: [
          ["Model blur","Fourier domain"],
          ["Regularize","gradient"],
          ["Sample","Gibbs"],
          ["Change prior","Laplacian"],
          ["Evaluate","relative error"],
        ],
        result: "Two images · two regularization priors",
      }),
    },
    "openrad": {
      note: "method outline",
      svg: methodIndex({
        heading: "OPENRAD · LOCAL INFERENCE",
        steps: [
          ["Open X-ray","DICOM / PNG / JPEG"],
          ["Score chest","DenseNet-121"],
          ["Localize","wrist fractures"],
          ["Segment","MedSAM"],
          ["Review","heatmaps / masks"],
        ],
        result: "Three models · in-browser inference",
      }),
    },
    "proxypile": {
      note: "method outline",
      svg: methodIndex({
        heading: "PROXYPILE · VR KITCHEN",
        steps: [
          ["Select ingredient","point and grab"],
          ["Use copy","pour into pot"],
          ["Compare","keep / discard"],
          ["Repeat","60 dishes"],
          ["Measure","time and grabs"],
        ],
        result: "15 people · 690 cooking steps",
      }),
    },
    "island-game": {
      note: "method outline",
      svg: methodIndex({
        heading: "THE FIFTH FLAME · CHAPTER 1",
        steps: [
          ["Land","shipwreck"],
          ["Explore","Lastlight"],
          ["Fight","old farm"],
          ["Light beacon","hilltop"],
          ["Unlock travel","glider"],
        ],
        result: "Godot 4.8 · Terrain3D · Windows",
      }),
    },
    "bert-clip": {
      note: "reported results",
      svg: bars({
        heading: "MACRO-F1 · 500 SST-2 SENTENCES",
        sub: "whole-word Partition SHAP on both models",
        rows: [
          ["BERT (tuned)", 0.936, true],
          ["CLIP (0-shot)", 0.702, false],
          ["additivity", 1, false, "100%"],
        ],
      }),
    },
    siteguard: {
      note: "reported results",
      svg: lollipops({
        heading: "YOLO26n · INITIAL BENCHMARK",
        sub: "five PPE classes, worker-to-PPE matching",
        min: 0.7,
        max: 1,
        rows: [
          ["precision", 0.906, false],
          ["recall", 0.835, false],
          ["mAP50", 0.878, true],
        ],
      }),
    },
    banglacaption: {
      note: "reported results",
      svg: slope({
        heading: "RECALL@1 · BANGLACAPTION40K",
        sub: "tuning 0.33% of CLIP parameters",
        left: "baseline",
        right: "fine-tuned",
        max: 20,
        rows: [
          ["I→T", 6.17, 17.64, true],
          ["T→I", 1.59, 11.26, false],
        ],
      }),
    },
    reconstruction: {
      note: "method outline",
      svg: methodIndex({
        heading: "MULTI-VIEW PIPELINE · MATLAB",
        steps: [
          ["Calibrate cameras", "intrinsics"],
          ["Match features", "SIFT · SURF · ORB"],
          ["Verify matches", "RANSAC"],
          ["Two-view geometry", "F-matrix · pose"],
          ["Refine structure", "bundle adjust"],
        ],
        result: "672 tracks · 4.47 px reprojection",
      }),
    },
    "ppg-hrv": {
      note: "method outline",
      svg: methodIndex({
        heading: "PPG → HRV PIPELINE · PYTHON",
        steps: [
          ["Filter signal", "Butterworth"],
          ["Detect peaks", "adaptive"],
          ["Clean intervals", "IBI"],
          ["HRV features", "time · freq"],
          ["Test conditions", "Friedman · Wilcoxon"],
        ],
        result: "10 participants · baseline vs music",
      }),
    },
    "data-analysis": {
      note: "method outline",
      svg: methodIndex({
        heading: "NOTEBOOK STUDIES · PANDAS",
        steps: [
          ["Housing", "EDA"],
          ["Global COVID-19 outcomes", "EDA"],
          ["Mobile-app ratings", "EDA"],
          ["Clean, explore, plot", "each study"],
        ],
        result: "8 notebooks · written interpretation",
      }),
    },
  };
})();

var projects = [
  {
    id: "siteguard",
    status: { text: "In development", kind: "live" },
    context: "Team project · Bordeaux · Sep 2026 – Present",
    title: "SiteGuard AI: Construction Safety",
    summary:
      "I lead the machine learning work on a system that tracks workers, checks protective equipment against site rules and records incidents for review.",
    metric: { value: "5", label: "person and equipment classes" },
    tags: ["YOLO26s", "ByteTrack", "PyTorch", "OpenCV", "FastAPI", "Docker"],
    metrics: [
      ["5", "detection classes"],
      ["0.878", "initial YOLO26n mAP50"],
    ],
    facts: [
      ["Role", "Machine learning lead on a team project"],
      ["Classes", "Person, helmet, vest, no helmet and no vest"],
      ["Current detector", "YOLO26s, PPE v3"],
      ["Tracking", "ByteTrack with camera motion compensation"],
    ],
    problem:
      "The rules for a worker depend on where they are on site. A camera pan can also make a stationary worker appear to move across a zone boundary.",
    approach: [
      "Compared YOLO26n, YOLO26s and YOLOv8n on the five detection classes.",
      "Associated protective equipment with individual workers and tracked worker IDs across frames.",
      "Mapped workers into the reference camera view and checked their positions against safety zones.",
      "Recorded sustained violations with supporting evidence for review in the dashboard.",
    ],
    results: [
      "The initial YOLO26n detector achieved 0.906 precision, 0.835 recall and 0.878 mAP50 on its held-out test set.",
      "The integrated pipeline now uses YOLO26s. The chart shows the earlier detector benchmark. End-to-end performance is still under evaluation.",
    ],
    links: [],
  },
  {
    id: "openrad",
    status: {"text":"Research tool","kind":"done"},
    context: "Medical imaging · Dec 2026",
    title: "OpenRad",
    summary: "A browser-based viewer for chest and wrist X-rays. All three models run on the user’s device, so the images stay local.",
    metric: {"value":"14","label":"chest findings with heatmaps"},
    tags: ["ONNX Runtime Web","DenseNet-121","MedSAM","DICOM"],
    metrics: [
      [
        "3",
        "models"
      ],
      [
        "14",
        "chest findings"
      ],
      [
        "0",
        "image uploads"
      ]
    ],
    facts: [
      [
        "Purpose",
        "Research and education only. Unsuitable for clinical diagnosis or treatment decisions."
      ],
      [
        "Inputs",
        "PNG, JPEG and uncompressed DICOM images"
      ],
      [
        "Privacy",
        "Inference runs in the browser on the user’s device."
      ]
    ],
    problem: "I wanted to explore X-ray models interactively without sending the images to a remote inference service.",
    approach: [
      "Run a DenseNet-121 model to score 14 chest findings and display a heatmap for each score.",
      "Draw boxes around possible fractures in paediatric wrist X-rays.",
      "Use a user-drawn box to prompt MedSAM and measure the segmented area."
    ],
    results: [
      "The viewer combines model output with zoom, contrast and inversion controls, plus a printable one-page report."
    ],
    links: [],
  },
  {
    id: "island-game",
    status: {"text":"Playable build","kind":"done"},
    context: "Game development · Dec 2026",
    title: "The Fifth Flame",
    summary: "An open-world island adventure built in Godot. Players explore a harbour town, fight enemies and unlock a glider by lighting a beacon.",
    metric: {"value":"3D","label":"island world built with Terrain3D"},
    tags: ["Godot 4.8","GDScript","Terrain3D","Windows"],
    metrics: [
      [
        "4",
        "quality presets"
      ],
      [
        "2",
        "Windows launch modes"
      ]
    ],
    facts: [
      [
        "Format",
        "Single-player, third-person island adventure"
      ],
      [
        "Engine",
        "Godot 4.8 and Terrain3D 1.1"
      ],
      [
        "Platform",
        "Windows desktop"
      ]
    ],
    problem: "I wanted players to find their way across the island through landmarks, character interactions and quests, while keeping progress between play sessions.",
    approach: [
      "Connected the shipwreck, harbour, farm and beacon through a sequence of encounters and objectives.",
      "Built melee combat, gliding, campfire checkpoints and saved quest progress.",
      "Packaged the game with normal and safe launch modes and adjustable graphics quality."
    ],
    results: [
      "The first chapter is playable in a portable Windows build. Players can start a separate chapter save without disturbing their regular progress."
    ],
    links: [],
  },
  {
    id: "proxypile",
    featured: true,
    status: {"text":"Study complete","kind":"done"},
    context: "VR user study · 2026",
    title: "ProxyPile",
    summary: "In a VR kitchen, we tested whether keeping virtual copies of ingredients helps people cook faster or gets in their way.",
    metric: {"value":"15","label":"participants in the pilot study"},
    tags: ["Godot","OpenXR","Meta Quest","User studies"],
    metrics: [
      [
        "15",
        "participants"
      ],
      [
        "60",
        "dishes"
      ],
      [
        "690",
        "cooking steps"
      ]
    ],
    facts: [
      [
        "Setting",
        "Immersive interaction study at Université de Bordeaux"
      ],
      [
        "Task",
        "Prepare a sequence of dishes in a virtual kitchen."
      ],
      [
        "Conditions",
        "Copies that disappear after use versus copies that remain available."
      ]
    ],
    problem: "Keeping a copy within reach can spare a trip across the room. When many copies remain, the workspace gets crowded.",
    approach: [
      "Built a VR kitchen in Godot and compared temporary and permanent copies.",
      "Measured step times, repeat interactions and grabs unrelated to the next ingredient."
    ],
    results: [
      "In this pilot, permanent copies took 28% more time per step. We counted 169 extra grabs with permanent copies and 26 with temporary copies.",
      "Preferences were mixed. Seven participants preferred permanent copies, five preferred temporary copies and three had no preference."
    ],
    links: [
      [
        "Repository",
        "https://github.com/muqsitamir/proxypile"
      ],
      [
        "Study report (PDF)",
        "https://github.com/muqsitamir/proxypile/blob/main/docs/ProxyPile_user_study.pdf"
      ]
    ],
  },
  {
    id: "sentinel2",
    featured: true,
    status: {"text":"Dataset published","kind":"done"},
    context: "Remote sensing · Dec 2026",
    title: "Sentinel-2 Disaster Change 2026",
    summary: "I built a Kaggle dataset of paired satellite images and change masks covering 317 wildfires, floods, storms and volcanic events.",
    metric: {"value":"3,850","label":"before-and-after image pairs"},
    tags: ["Python","Sentinel-2","GeoTIFF","STAC","Kaggle"],
    metrics: [
      [
        "3,850",
        "image pairs"
      ],
      [
        "317",
        "events"
      ],
      [
        "10 m",
        "pixel size"
      ],
      [
        "11",
        "channels per image"
      ]
    ],
    facts: [
      [
        "Source",
        "Sentinel-2 imagery and disaster event catalogues"
      ],
      [
        "Coverage",
        "2,260 wildfire, 1,505 flood, 70 storm and 15 volcano pairs"
      ],
      [
        "Tile size",
        "256 × 256 pixels, covering 2.56 × 2.56 km"
      ],
      [
        "Labels",
        "Changed, unchanged and ignored pixels"
      ]
    ],
    problem: "A model can appear to generalize if it sees nearby crops of the same disaster during training and testing. I wanted to measure change detection on separate events.",
    approach: [
      "Matched disaster records to before-and-after Sentinel-2 scenes and extracted aligned image pairs.",
      "Kept expert polygon labels separate from masks estimated from spectral changes. Each pair carries information about label source and quality.",
      "Assigned the two images and all tiles from a given event to one split."
    ],
    results: [
      "Published 2,695 training pairs, 577 validation pairs and 578 test pairs on Kaggle.",
      "1,509 pairs use expert Copernicus EMS polygons. The remaining 2,341 have weaker labels derived from spectral indices."
    ],
    links: [
      [
        "Dataset on Kaggle",
        "https://www.kaggle.com/datasets/gourabroy553/sentinel2-disaster-change-2026"
      ],
      [
        "Build pipeline",
        "https://github.com/GourabRoy551/sentinel2-disaster-change-2026"
      ],
      [
        "Example notebook",
        "https://www.kaggle.com/code/gourabroy553/sentinel-2-disaster-change-2026-first-look"
      ]
    ],
  },
  {
    id: "bert-clip",
    status: { text: "Text study", kind: "done" },
    context: "TRDP · Université de Bordeaux & UAM · 2026",
    title: "BERT vs CLIP with Whole-Word Partition SHAP",
    summary:
      "Do a fine-tuned BERT and a zero-shot CLIP text encoder rely on the same words? A reproducible SHAP comparison on 500 balanced SST-2 sentences.",
    metric: { value: "0.936", label: "BERT macro-F1, vs 0.702 for zero-shot CLIP" },
    tags: ["Python", "PyTorch", "BERT", "CLIP", "SHAP", "Bootstrap CI"],
    metrics: [
      ["0.936", "BERT macro-F1"],
      ["0.702", "CLIP macro-F1"],
      ["1,000", "explanation records"],
      ["100%", "additivity checks passed"],
    ],
    facts: [
      ["Context", "Tutored Research and Development Project (TRDP), Erasmus Mundus IPCVAI"],
      ["Supervisors", "Prof. Jenny Benois-Pineau (Université de Bordeaux) and Prof. Marcos Escudero-Viñolo (UAM)"],
      ["Data", "500 balanced sentences from SST-2"],
      ["Stack", "Python, PyTorch, BERT, CLIP, SHAP"],
    ],
    problem:
      "Attention maps are often read as explanations, but it is not clear that they show what a transformer actually relies on. The project asks whether attention-based explanations such as RFEM (Ayyar et al., 2025) stay faithful beyond Vision Transformers, and how they compare with perturbation-based Partition SHAP on the same inputs.",
    approach: [
      "Evaluated a fine-tuned BERT classifier and a frozen zero-shot CLIP text encoder on the same 500 balanced SST-2 sentences.",
      "Generated whole-word Partition SHAP explanations for NEG, POS, and decision-margin outputs: 1,000 explanation records.",
      "Checked the explanations with additivity, deletion-based faithfulness, rationale proxies, cross-model agreement, bootstrap confidence intervals, and runtime.",
    ],
    results: [
      "BERT reached 0.936 macro-F1 versus 0.702 for zero-shot CLIP.",
      "Both models passed every additivity check.",
      "The follow-up study compares SHAP and RFEM on text and image inputs using the same evaluation protocol.",
    ],
    links: [],
  },
  {
    id: "wiener-hunt",
    status: {"text":"Code available","kind":"done"},
    context: "Bordeaux · Dec 2026",
    title: "Wiener–Hunt Image Deconvolution",
    summary: "Our team compared regularized and Bayesian methods for recovering two images degraded by blur and noise.",
    metric: {"value":"0.0170","label":"relative squared error on image 1"},
    tags: ["MATLAB","Fourier analysis","Gibbs sampling","Image restoration"],
    metrics: [
      [
        "2",
        "test images"
      ],
      [
        "0.01701",
        "error on image 1"
      ],
      [
        "0.02862",
        "error on image 2"
      ]
    ],
    facts: [
      [
        "Course",
        "Image reconstruction, Université de Bordeaux"
      ],
      [
        "Team",
        "Olena Mikhailova, Narmeen Sabah Siddiqui, Gourab Roy and Ai Yamamoto"
      ],
      [
        "Measure",
        "Squared error relative to the energy of the reference image"
      ]
    ],
    problem: "Direct inversion amplifies noise where the blur removes high frequencies. How much regularization can we apply without losing image detail?",
    approach: [
      "Implemented penalized least squares in the Fourier domain and compared the reconstructions against reference images.",
      "Used Gibbs sampling to estimate unknown parameters and compared gradient and Laplacian priors."
    ],
    results: [
      "The Laplacian-prior posterior mean reduced relative squared error from 0.04315 to 0.01701 on the first image and from 0.06898 to 0.02862 on the second.",
      "These are results on two course examples."
    ],
    links: [
      [
        "Repository",
        "https://github.com/GourabRoy551/wiener-hunt-image-deconvolution"
      ],
      [
        "Report (PDF)",
        "https://github.com/GourabRoy551/wiener-hunt-image-deconvolution/blob/main/report/Wiener_Hunt_TP1_TP2_Report.pdf"
      ]
    ],
  },
  {
    id: "banglacaption",
    status: { text: "Completed", kind: "done" },
    context: "Multimodal retrieval · 2026",
    title: "BanglaCaption40K: Bengali Image-Text Retrieval",
    summary:
      "A Bengali image-text benchmark of 43,868 images and 217,526 captions, with parameter-efficient CLIP fine-tuning.",
    metric: { value: "17.64", label: "image-to-text R@1, up from 6.17" },
    tags: ["CLIP", "PyTorch", "Image-text retrieval", "Parameter-efficient tuning"],
    metrics: [
      ["43,868", "images"],
      ["217,526", "Bengali captions"],
      ["6.17 → 17.64", "image-to-text R@1"],
      ["1.59 → 11.26", "text-to-image R@1"],
    ],
    facts: [
      ["Task", "Image-text retrieval in Bengali"],
      ["Model", "CLIP with lightweight fine-tuning (0.33% of the parameters)"],
      ["Analysis", "Token ablation, patch perturbation, and error analysis"],
      ["Stack", "Python, PyTorch, CLIP"],
    ],
    problem:
      "Vision-language retrieval is far less studied for Bengali than for English. BanglaCaption40K provides a benchmark to measure it and a baseline to improve on.",
    approach: [
      "Built a benchmark of 43,868 images with 217,526 Bengali captions.",
      "Fine-tuned CLIP lightly, updating 0.33% of its parameters.",
      "Analysed model behaviour with token ablation, patch perturbation, and error analysis.",
    ],
    results: ["Image-to-text R@1 rose from 6.17 to 17.64.", "Text-to-image R@1 rose from 1.59 to 11.26."],
    links: [["Benchmark repository", "https://github.com/GourabRoy551/banglacaption40k-xai-retrieval-benchmark"]],
  },
  {
    id: "reconstruction",
    status: { text: "Code available", kind: "done" },
    context: "3DVMMC Lab · UAM Madrid · 2026",
    title: "Calibrated Multi-View 3D Reconstruction",
    summary: "A MATLAB pipeline from camera calibration to bundle adjustment for sparse multi-view 3D reconstruction.",
    metric: { value: "4.47 px", label: "reprojection error over 672 tracks" },
    tags: ["MATLAB", "RANSAC", "Bundle adjustment", "Epipolar geometry"],
    metrics: [
      ["4.47 px", "reprojection error"],
      ["672", "multi-view tracks"],
    ],
    facts: [
      ["Course", "Vision for Multiple or Moving Cameras (3DVMMC), UAM Madrid"],
      ["Stack", "MATLAB"],
    ],
    problem:
      "Recover sparse 3D structure and camera poses from several calibrated views of the same scene.",
    approach: [
      "Camera calibration, then SIFT, SURF, and ORB feature matching with RANSAC verification.",
      "Fundamental-matrix estimation, epipolar geometry, and pose estimation.",
      "Sparse reconstruction refined with bundle adjustment.",
    ],
    results: ["The final reconstruction retained 672 tracks with 4.47 px reprojection error."],
    links: [["Repository", "https://github.com/GourabRoy551/Calibrated-Multi-View-3D-Reconstruction"]],
  },
  {
    id: "ppg-hrv",
    status: { text: "Code available", kind: "done" },
    context: "BMSP · PPKE Budapest · Dec 2025",
    title: "Cardiac Autonomic Assessment via PPG-Derived HRV",
    summary: "PPG-derived heart-rate variability under personalised music for 10 participants, with statistical testing.",
    metric: { value: "10", label: "participants, baseline vs music conditions" },
    tags: ["Python", "NumPy", "SciPy", "Signal processing", "Statistical testing"],
    metrics: [["10", "participants"]],
    facts: [
      ["Course", "Biomedical Signal Processing (BMSP), PPKE Budapest"],
      ["Stack", "Python, NumPy, SciPy"],
    ],
    problem:
      "Measure how heart-rate variability derived from PPG changes between a baseline condition and personalised music conditions.",
    approach: [
      "Modular Python pipeline with Butterworth filtering, adaptive peak detection, and IBI cleaning.",
      "Time- and frequency-domain HRV features.",
      "Friedman and Wilcoxon tests, plus an individual responsiveness classifier.",
    ],
    results: ["A repeatable pipeline from raw PPG to per-participant HRV statistics across conditions."],
    links: [["Repository", "https://github.com/GourabRoy551/cardiac-autonomic-ppg-hrv"]],
  },
  {
    id: "data-analysis",
    status: { text: "Code available", kind: "done" },
    context: "Data analysis portfolio",
    title: "Exploratory Analysis and Visualization",
    summary:
      "Eight notebook studies covering housing, global COVID-19 outcomes, and mobile-app ratings, with repeatable cleaning and written interpretation.",
    metric: { value: "8", label: "notebook-based studies" },
    tags: ["Python", "Pandas", "Matplotlib", "Jupyter"],
    metrics: [["8", "notebook studies"]],
    facts: [
      ["Topics", "Housing, global COVID-19 outcomes, mobile-app ratings"],
      ["Stack", "Python, Pandas, Matplotlib, Jupyter"],
    ],
    problem: "Turn raw public datasets into clear, defensible findings.",
    approach: [
      "Repeatable cleaning for each dataset.",
      "Exploratory analysis and visualization.",
      "Written interpretation of each result.",
    ],
    results: ["Eight self-contained notebooks, each from raw data to written conclusions."],
    links: [["Repository", "https://github.com/GourabRoy551/DataVisualization"]],
  },
];
