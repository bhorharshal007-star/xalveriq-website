/* =========================================================
   SBSR NOTES - EDIT THIS FILE TO ADD YOUR LINKS
   ---------------------------------------------------------
   For every subject, paste its Google Drive folder link
   between the quotes of `drive: ""`.
   Leave it empty ("") and the card shows "Link coming soon".
   Nothing else needs to change.
   ========================================================= */

window.SBSR = {
  whatsapp: {
    fy: "https://chat.whatsapp.com/Fu71LbDrpdjJebGRJQSDRc",
    sy: "https://chat.whatsapp.com/HdYuxiKhYtK87BC8pgX20o"
  },

  years: {
    fy: {
      short: "FY",
      title: "First Year",
      color: "coral",
      semesters: [
        {
          name: "Semester 1",
          subjects: [
            { code: "24IMBS101", name: "Applied Physics", topics: ["Quantum mechanics", "Lasers", "Semiconductors", "Optics"], img: "img/applied-physics-prism.png", icon: "atom", drive: "" },
            { code: "24IMBS102", name: "Applied Chemistry", topics: ["Electrochemistry", "Spectroscopy", "Polymers", "Water treatment"], img: "img/applied-chemistry-flask.png", icon: "flask", drive: "" },
            { code: "24IMBS103", name: "Biostatistics", topics: ["Probability", "Distributions", "Hypothesis testing", "Regression"], img: "img/biostatistics-chart.png", icon: "chart", drive: "" },
            { code: "24IMES101", name: "Basic Mechanical Engineering", topics: ["Thermodynamics", "Engines", "Fluid mechanics", "Heat transfer"], icon: "gear", drive: "" },
            { code: "24IMBT101", name: "Microbiology", topics: ["Microbial growth", "Sterilization", "Staining", "Culture media"], img: "img/microscope.png", icon: "microbe", drive: "" },
            { code: "24IMBCM", name: "Bridge Course in Mathematics", topics: ["Calculus", "Algebra", "Trigonometry", "Matrices"], icon: "sigma", drive: "" },
            { code: "24IMBS202", name: "Introduction to Environmental Studies", topics: ["Ecosystems", "Biodiversity", "Pollution", "Sustainability"], icon: "leaf", drive: "" },
            { code: "", name: "English Communication and Holistic Personality Development", topics: ["Grammar", "Public speaking", "Writing skills", "Personality development"], icon: "chat", drive: "" }
          ]
        },
        {
          name: "Semester 2",
          subjects: [
            { code: "24IMES102", name: "Basic Electrical Engineering", topics: ["Circuit laws", "AC circuits", "Transformers", "Motors"], icon: "bolt", drive: "" },
            { code: "24IMBS201", name: "Applied Mathematics", topics: ["Differential equations", "Laplace transforms", "Complex analysis", "Vector calculus"], icon: "sigma", drive: "" },
            { code: "24IMBT201", name: "Genetics", topics: ["Mendelian laws", "Linkage", "Mutations", "Pedigree analysis"], img: "img/dna-model.png", icon: "dna", drive: "" },
            { code: "24IMBT202", name: "Cell Biology", topics: ["Cell organelles", "Cell cycle", "Membrane transport", "Cell signaling"], icon: "cell", drive: "" },
            { code: "24IMBT203", name: "Biochemistry", topics: ["Carbohydrates", "Proteins", "Lipids", "Metabolism"], img: "img/purple-flask.png", icon: "molecule", drive: "" },
            { code: "24IMCS202", name: "Introduction to Linux and Programming", topics: ["Linux commands", "Shell scripting", "C programming", "Algorithms"], icon: "code", drive: "" }
          ]
        }
      ]
    },

    sy: {
      short: "SY",
      title: "Second Year",
      color: "teal",
      semesters: [
        {
          name: "Semester 3",
          subjects: [
            { name: "Molecular Biology",                   topics: ["DNA replication", "Transcription", "Translation", "Gene regulation"], icon: "dna",      drive: "" },
            { name: "Mammalian Physiology",                topics: ["Cardiovascular system", "Respiration", "Nervous system", "Renal physiology"], icon: "heart",    drive: "" },
            { name: "Enzymology",                          topics: ["Enzyme kinetics", "Enzyme inhibition", "Catalysis", "Immobilization"], img: "img/second-year-flask.png", icon: "molecule", drive: "" },
            { name: "Basic Concepts in Bioinformatics",    topics: ["Sequence alignment", "Biological databases", "Phylogenetics", "Genome annotation"], icon: "chart",    drive: "" },
            { name: "Java and Web Technology",             topics: ["OOP concepts", "Servlets", "HTML and CSS", "JavaScript"], icon: "code",     drive: "" },
            { name: "Basic Concepts in Electronics",       topics: ["Semiconductor devices", "Amplifiers", "Logic gates", "Operational amplifiers"], icon: "bolt",     drive: "" }
          ]
        },
        {
          name: "Semester 4",
          subjects: [
            { name: "Genetic Engineering",                 topics: ["Restriction enzymes", "Cloning vectors", "PCR", "Gene transfer"], icon: "scissors", drive: "" },
            { name: "Data Mining & Warehousing / Big Data", topics: ["Data warehousing", "Classification", "Clustering", "Hadoop"], icon: "database", drive: "" },
            { name: "Immunology",                          topics: ["Antibodies", "MHC", "Vaccines", "Hypersensitivity"], icon: "shield",   drive: "" },
            { name: "Advanced Java",                       topics: ["JDBC", "Multithreading", "JSP", "Spring framework"], icon: "code",     drive: "" },
            { name: "Basic Concepts of Drug Design",       topics: ["Lead discovery", "QSAR", "Pharmacokinetics", "Molecular docking"], icon: "pill",     drive: "" },
            { name: "Economics for Engineering",           topics: ["Demand and supply", "Cost analysis", "Market structures", "Break-even analysis"], icon: "coin",     drive: "" }
          ]
        }
      ]
    }
  }
};
