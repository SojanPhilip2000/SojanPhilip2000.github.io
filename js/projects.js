/* =========================================================
   EDIT THIS FILE to update the portfolio.
   - Add a film: copy one { ... } block in PROJECTS and change it.
   - Order in the list = order on the reel.
   - still:   image path (jpg/png/webp/svg), ideally 16:10 or 16:9
   - preview: optional short muted .mp4 that plays on hover
   - video:   YouTube / Vimeo link, or a path to an .mp4 (leave "" = "coming soon")
   NOTE: the sample videos below are free open-source films used as
   stand-ins. Replace them with your own work.
   ========================================================= */

const PROFILE = {
  name: "Sojan Philip",
  role: "Director",
  tagline: "Stories about small towns, long silences and the people in between.",
  location: "Kerala, India",
  bio: [
    "I'm an aspiring writer-director drawn to quiet, character-driven stories: people on the edge of a decision, places that remember more than they say.",
    "I've written and directed a short film with small crew, natural light and a lot of patience."
  ],
  statement: "I want the audience to lean in, not sit back. The frame should hold a little longer than is comfortable, long enough to feel something they didn't expect.",
  email: "sojanphilip2000@gmail.com",
  links: {


    Instagram: "https://www.instagram.com/random_nobody___/",
    Letterboxd: ""
  },
  cv: "",              // e.g. "assets/Sojan-Philip-CV.pdf"
  portrait: "assets/sojan-portrait.jpg"
};

const PROJECTS = [
  {
    title: "Love Action Camera",
    type: "Short Film",
    year: "",                              // e.g. 2025
    runtime: "",                           // e.g. "12 min"
    status: "Preview · Not the final cut", // shown as a badge; set "" once the film is finished
    still: "assets/stills/short-film.jpg",
    preview: "",
    video: "https://youtu.be/hvcnxYzfDlI",
    featured: true,                        // also embed this film directly on the page
    logline: "A shy schoolboy's plan to wish his crush a happy birthday lands him in the principal's office, where the CCTV monitors show him exactly what he was hoping to see.",
    credits: [["Written & Directed by", "Sojan Philip"]],
    laurels: []
  }
];

/* =========================================================
   SCRIPT + STORYBOARD (shown in the "Script" section)
   - pdf:    the full script, opened/downloaded from the page
   - panels: storyboard illustrations, in story order
   ========================================================= */
const SCRIPT = {
  film: "Love Action Camera",
  language: "Malayalam",
  pages: 16,
  pdf: "assets/love-action-camera-script.pdf",
  logline: "A shy schoolboy's plan to wish his crush a happy birthday lands him in the principal's office, where the CCTV monitors show him exactly what he was hoping to see.",
  characters: ["Abhi (Abhinav)", "Joppy", "Gauri", "Tania", "The Principal (Father)", "The Teacher"],
  panels: [
    { img: "assets/storyboard/01-classroom.svg", scene: "Sc. 1", title: "Not Listening",
      text: "Joppy is busy retelling a movie. Abhi is busy looking at Gauri." },
    { img: "assets/storyboard/02-chalk.svg", scene: "Sc. 1", title: "The Chance",
      text: "Joppy pushes Abhi to follow Gauri out of class. The teacher notices, and Abhi ends up at the board holding a piece of chalk." },
    { img: "assets/storyboard/03-gate.svg", scene: "Sc. 3", title: "Every Single Day",
      text: "The boys wait across from the school gate. Every day, Gauri leaves on the back of her brother's scooter." },
    { img: "assets/storyboard/04-tipoff.svg", scene: "Sc. 3–4", title: "The Informer",
      text: "Joppy gets Tania to help. Her message: tomorrow is Gauri's birthday, and she'll walk from church to school alone." },
    { img: "assets/storyboard/05-morning.svg", scene: "Sc. 5–6", title: "8:00 AM",
      text: "The big day. Joppy oversleeps, Abhi drags him out of bed, and by the time they reach the church the service is over." },
    { img: "assets/storyboard/06-idcard.svg", scene: "Sc. 7", title: "The ID Card Plan",
      text: "Gauri goes up to the senior floor with birthday sweets. Joppy takes Abhi's ID card so Abhi can say he came up to pay the fine for forgetting it." },
    { img: "assets/storyboard/07-caught.svg", scene: "Sc. 8", title: "A Hand on the Shoulder",
      text: "Abhi finally gets a moment alone with Gauri, and the principal's hand lands on his shoulder." },
    { img: "assets/storyboard/08-cctv.svg", scene: "Sc. 8", title: "Love, Action, Camera",
      text: "Mid-scolding, Abhi watches the CCTV: Gauri finds his ID card on a desk in their classroom and kisses it." },
    { img: "assets/storyboard/09-final.svg", scene: "Final shot", title: "“What?”",
      text: "Abhi runs back to class grinning. Gauri raises an eyebrow. He shrugs: nothing." }
  ]
};
