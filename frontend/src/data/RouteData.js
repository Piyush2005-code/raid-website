/**
 * YOUR ROUTE INTO AI
 * ==================
 * The stops on the home page's circuit map.
 *
 * TO CHANGE A STOP: edit its title, summary or links below.
 * TO ADD A LINK: add { kind, title, to } for a page on this site, or
 *                { kind, title, href } for another site.
 *   kind is a short label, such as "Course", "RAID post", "RAID project" or "Paper".
 *
 * `wide` and `tall` place the stop on the map for desktop and phone, as
 * [percent from the left, pixels from the top]. If you move a stop, update the
 * traces in Home/components/Route.jsx too.
 */
export const RouteStops = [
  {
    id: "python",
    title: "Python",
    summary: "Nearly everything in AI is written in Python. Learn enough to load data, write functions and work with arrays.",
    links: [
      { kind: "Reference", title: "Python Programming, W3Schools", href: "https://www.w3schools.com/python/" },
      { kind: "Course", title: "Learn Python, Kaggle", href: "https://www.kaggle.com/learn/python" },
      { kind: "Guide", title: "NumPy: the absolute basics for beginners", href: "https://numpy.org/doc/stable/user/absolute_beginners.html" },
    ],
    wide: [7, 170],
    tall: [16, 60],
  },
  {
    id: "machine-learning",
    title: "Machine learning",
    summary: "Regression, classification and how to tell whether a model works. Then read the same algorithms written from scratch by RAID members.",
    links: [
      { kind: "Course", title: "Machine Learning, Coursera", href: "https://www.coursera.org/specializations/machine-learning-introduction" },
      { kind: "RAID project", title: "ML and DL algorithms using only NumPy", href: "https://github.com/RoboticsClubIITJ/ML-DL-implementation" },
      { kind: "RAID project", title: "FIFA player worth model", href: "https://github.com/AISocietyIITJ/PlaWorDet-WARP24" },
    ],
    wide: [27, 170],
    tall: [50, 60],
  },
  {
    id: "deep-learning",
    title: "Deep learning",
    summary: "Build a neural network by hand once, so the frameworks stop feeling like magic. Then learn PyTorch.",
    links: [
      { kind: "Course", title: "Neural Networks: Zero to Hero, Andrej Karpathy", href: "https://karpathy.ai/zero-to-hero.html" },
      { kind: "Course", title: "Practical Deep Learning for Coders, fast.ai", href: "https://course.fast.ai/" },
      { kind: "Guide", title: "PyTorch: learn the basics", href: "https://docs.pytorch.org/tutorials/beginner/basics/intro.html" },
    ],
    wide: [47, 170],
    tall: [84, 60],
  },
  {
    id: "transformers",
    title: "Transformers",
    summary: "The architecture behind modern language models. Start with our post, then read the paper that began it.",
    links: [
      { kind: "RAID post", title: "Understanding Transformers", to: "/blogs/introduction-to-transformers" },
      { kind: "Course", title: "LLM Course, Hugging Face", href: "https://huggingface.co/learn/llm-course" },
      { kind: "Paper", title: "Attention Is All You Need", href: "https://arxiv.org/abs/1706.03762" },
    ],
    wide: [69, 50],
    tall: [16, 210],
  },
  {
    id: "diffusion",
    title: "Diffusion",
    summary: "How image generators turn noise into pictures. Two of our posts cover it, from the idea to Stable Diffusion.",
    links: [
      { kind: "RAID post", title: "Diffusion Models Explained", to: "/blogs/diffusion-models-explained" },
      { kind: "RAID post", title: "It All Starts With Noise!", to: "/blogs/stable-diffusion-explained" },
      { kind: "Paper", title: "Denoising Diffusion Probabilistic Models", href: "https://arxiv.org/abs/2006.11239" },
    ],
    wide: [69, 170],
    tall: [50, 210],
  },
  {
    id: "reinforcement-learning",
    title: "Reinforcement learning",
    summary: "Agents that learn by trying. RAID members have trained them to walk, play VizDoom and play football.",
    links: [
      { kind: "RAID post", title: "Getting Started with Reinforcement Learning", to: "/blogs/intro-to-reinforcement-learning" },
      { kind: "RAID project", title: "Santa 23: puzzles, VizDoom and football agents", href: "https://github.com/AISocietyIITJ/Santa-23-WARP24" },
      { kind: "Paper", title: "Playing Atari with Deep Reinforcement Learning", href: "https://arxiv.org/abs/1312.5602" },
    ],
    wide: [69, 290],
    tall: [84, 210],
  },
  {
    id: "build",
    title: "Build with RAID",
    summary: "Take it to a real project. WARP runs every winter and Summer RAID every summer, both with guidance from seniors.",
    links: [
      { kind: "This site", title: "What we do, season by season", to: "/#about" },
      { kind: "This site", title: "See what members have built", to: "/projects" },
      { kind: "This site", title: "Ask us how to join in", to: "/contactus" },
    ],
    wide: [92, 170],
    tall: [50, 360],
  },
];
