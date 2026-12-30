/* Projects, grouped by year on the page.

   title, date, year, short, result, links     shown in the list
   image or art     picture file, or drawing made in index.html
   status, topics, text, points, lead, tools   shown at the top of the project page
   live             the project page contains a live demo
   id + page        project page, as blocks: h (heading), p, list, fig, nums, table, demo
   The French texts are in fr.js. */

/* One line under each year */
window.YEARS = [
  [2026, "Machine learning for fluids"],
  [2025, "PhD completed"],
  [2024, "Research abroad"],
  [2020, "Engineering degree"],
  [2019, "First CFD study"]
];

window.PROJECTS = [
  {
    title: "A surrogate model for airfoil CFD",
    id: "airfoil-surrogate",
    date: "Dec 2026",
    year: 2026,
    short: "A model that predicts the airflow around a wing section in milliseconds instead of a full CFD run.",
    result: "R² of 0.9996 on lift, on 111 CFD cases it never saw",
    status: "Published",
    live: true,
    image: "airfrans-model.jpg",
    topics: ["Aerodynamics", "Scientific ML"],
    text: "A machine-learning model trained on AirfRANS RANS simulations of NACA 4-digit airfoils.",
    points: [
      "The full field of pressure, velocity and turbulent viscosity, by combining POD with an ensemble of neural networks.",
      "Lift and drag with their uncertainty: R² is 0.9996 for lift and 0.98 for drag on cases the model never saw.",
      "Inverse design with a conditional VAE: ask for a lift, get airfoil shapes.",
      "Lift-to-drag optimisation with a thickness constraint, kept within the limits of the training data."
    ],
    tools: ["POD", "β-VAE", "PyTorch", "TensorFlow", "JavaScript"],
    links: [["Open the live simulator", "https://el-abde.github.io/airfrans-naca4-surrogate/"], ["Code on GitHub", "https://github.com/EL-Abde/airfrans-naca4-surrogate"]],
    page: [
      ["h", "The problem"],
      ["p", "One RANS simulation of an airfoil takes far too long to run inside a design loop that needs thousands of evaluations. The aim here is a model that learns from existing simulations and answers in milliseconds, while saying how far it can be trusted."],
      ["h", "The data"],
      ["p", "489 simulations of NACA 4-digit airfoils from the public AirfRANS dataset (k-ω SST turbulence model, Reynolds number 2 to 6 million, angle of attack −5° to 15°). 378 are used for training and 111 are kept aside for testing."],
      ["h", "The method"],
      ["list", ["Compress each flow field (velocity, pressure, turbulent viscosity) into a few numbers, with POD, a linear method, or a β-VAE, a neural network.", "Train small neural networks to go from the shape, the Reynolds number and the angle to those numbers, then rebuild the field.", "Train five networks instead of one. Where they disagree, the prediction is uncertain."]],
      ["h", "Results"],
      ["nums", [["0.0067", "mean error on lift coefficient"], ["0.0002", "mean error on drag coefficient (median drag 0.0112)"], ["2 ms", "per prediction, in the browser"]]],
      ["fig", "airfrans-cfd.jpg", "Pressure field computed by CFD", "Pressure around a test airfoil at 13.2°, computed by CFD (RANS). Lift coefficient: 1.33."],
      ["fig", "airfrans-model.jpg", "Pressure field predicted by the surrogate model", "The same case predicted by the surrogate model. Lift coefficient: 1.34."],
      ["fig", "airfoil-parity.png", "Predicted against CFD lift and drag for 111 test airfoils; points lie close to the diagonal", "Prediction against CFD for the 111 test cases. A perfect model would put every point on the line. The largest drag value is clearly underestimated."],
      ["fig", "airfoil-compression.png", "Test error against the size of the compressed field, and error by flow variable for POD and the beta-VAE", "With only 8 numbers per field, the β-VAE has a 33% lower error than POD. The gain comes mostly from turbulent viscosity, the hardest variable. POD stays better on the vertical velocity."],
      ["h", "Using it for design"],
      ["p", "With a minimum thickness of 12% and the search kept near the training data, the best lift-to-drag ratio found is about 96, for a NACA 5312 at 7.6°. This is a model prediction and still needs a CFD check."],
      ["h", "An error I found and corrected"],
      ["p", "In my first version, drag was integrated on a coarse grid, which lost most of the friction at the wall, and friction is about two thirds of the drag here. My check looked perfect only because it compared the values with themselves. I recomputed the drag of all 489 cases on the original fine mesh and ran the whole study again. Lesson: check the data before the model."],
      ["h", "Limits"],
      ["list", ["The error is highest very close to the wall, within 2% of the chord.", "The model covers only 4-digit airfoils inside the training range.", "One training run per compression model, so small differences should be read with care."]]
    ]
  },
  {
    title: "Reinforcement learning against classical control",
    id: "reinforcement-learning",
    date: "Nov 2026",
    year: 2026,
    short: "A neural network learns by trial and error to control a moving mass, against two classical controllers.",
    result: "Within 9% of the best classical controller",
    status: "Published",
    live: true,
    topics: ["Scientific ML"],
    text: "Can a neural network learn, by trial and error, to control a system as well as an engineer's equations? I compared REINFORCE, coded from scratch, with PD and LQR controllers on 50 starting points it had never seen.",
    lead: "A neural network learns to control a moving mass by trial and error, and is compared with two classical controllers.",
    tools: ["TensorFlow", "REINFORCE", "LQR", "Python"],
    links: [["Code on GitHub", "https://github.com/EL-Abde/point-mass-controller"]],
    art: "control",
    page: [
      ["h", "The problem"],
      ["p", "A mass on a line must reach position 1 and stay there, with a limited force. The cost adds the distance to the target and the effort, so a lower cost is better."],
      ["h", "Three controllers"],
      ["list", ["PD: a force proportional to the distance and to the speed, tuned by hand.", "LQR: the best linear controller, computed from the equations of the system.", "REINFORCE: a small neural network that does not know the equations. It improves over 400 attempts."]],
      ["h", "Try the classical controllers"],
      ["demo", "control", "Red line: LQR. Other line: PD. Dashed line: target position, or zero force. Same gains and same cost as in the notebook."],
      ["h", "Results"],
      ["nums", [["22.5", "mean cost, LQR"], ["23.9", "mean cost, PD"], ["24.6", "mean cost, REINFORCE"]]],
      ["p", "LQR wins, as expected on a linear system whose equations are known. The learned controller comes within 9% of it without being given those equations. This is what makes the method useful when they are unknown or too complex."],
      ["fig", "rl-control.png", "Position, velocity and force over time for the PD, LQR and REINFORCE controllers from one starting point", "One of the 50 starting points. The learned controller goes past the target, then comes back slowly."],
      ["fig", "rl-training.png", "Total reward per episode over 400 episodes, rising towards zero", "Learning curve. The reward rises towards zero as the network improves."],
      ["h", "Next: controlling equations of physics"],
      ["p", "In the AI/ML for Fluids cohort I then applied more recent methods (PPO, SAC, TD3) to the 1D heat equation and to the viscous Burgers equation."],
      ["h", "Limits"],
      ["p", "One training run only. The cost varies a lot from one starting point to another, so the gaps between controllers are small compared with that spread."]
    ]
  },
  {
    title: "Neural operators and physics-informed networks",
    id: "neural-operators",
    date: "Oct 2026",
    year: 2026,
    short: "A network that gives the temperature field of a material made of two components, without solving the equations again.",
    result: "11% error on 300 new cases",
    status: "Completed",
    topics: ["Scientific ML", "Heat transfer"],
    text: "A DeepONet that predicts the temperature field of a heterogeneous 2D material from its conductivity and heat sources, and inverse PINNs that recover unknown parameters from data. Work from the AI/ML for Fluids cohort.",
    tools: ["PyTorch", "DeepXDE"],
    links: [["DeepONet code on GitHub", "https://github.com/EL-Abde/deeponet-heat-transfer"]],
    art: "conduction",
    page: [
      ["h", "The problem"],
      ["p", "A square plate is made of two materials that conduct heat differently, and contains one to four small heat sources. A classical solver must start again for each new layout. A neural operator learns the solver itself: give it any layout, and it returns the temperature field."],
      ["h", "The method"],
      ["list", ["A finite volume solver produces 2,000 random cases on a 10 × 10 grid: 1,400 for training, 300 for validation and 300 for testing. The left and right sides are held at zero temperature; the top and bottom are insulated.", "A DeepONet has two networks: one reads the materials and the heat sources, the other reads the position. Their product gives the temperature at that position."]],
      ["h", "Results"],
      ["nums", [["11%", "relative error on 300 validation cases"], ["8–12%", "on three test layouts"], ["393 s", "training time"]]],
      ["fig", "deeponet-field.png", "Conductivity, heat sources, reference temperature, DeepONet temperature and error for one unseen case", "One layout the network never saw (relative error 10.6%). From left to right: conductivity, heat sources, reference temperature, DeepONet prediction, error. The error is largest near the heat sources."],
      ["fig", "deeponet-training.png", "Training and validation error against epoch; the validation error levels off above the training error", "Training and validation error. The gap between them shows that the network partly memorises its training cases: more data would help."],
      ["h", "Inverse problems with PINNs"],
      ["p", "A physics-informed neural network (PINN) is trained to respect the equation itself. In the same cohort I used PINNs, with the DeepXDE library, to recover unknown parameters from data."],
      ["h", "Limits"],
      ["list", ["The grid is coarse, so point heat sources are only one cell wide.", "An error of 11% is enough to explore layouts, not to size a part."]]
    ]
  },
  {
    title: "2D heat diffusion solver in C++",
    live: true,
    id: "heat-diffusion-solver",
    date: "Jun 2026",
    year: 2026,
    short: "My own finite volume code for heat spreading in a metal plate, commented for students.",
    result: "Within 1 K of the exact solution",
    status: "Published",
    topics: ["CFD code", "Heat transfer"],
    text: "A finite volume solver for a cold metal plate with a hot disk at its centre, using an explicit, energy-conserving scheme. The code is commented for students, from the physical equation to the algorithm.",
    tools: ["C++", "Finite volume method", "Make", "Python"],
    links: [["Code on GitHub", "https://github.com/EL-Abde/cfd-heat-diffusion-fvm"]],
    art: "disk",
    page: [
      ["h", "The problem"],
      ["p", "A 10 × 10 mm metal plate at 300 K has a hot disk, 4 mm wide and at 700 K, in its centre. How does the heat spread?"],
      ["h", "The method"],
      ["list", ["The plate is cut into 100 × 100 small cells. For each one, the code adds up the heat that enters and leaves through its four faces: this is the finite volume method.", "Time advances by an explicit scheme: the new temperature depends only on the previous one. It is simple, but stable only if the time step is small enough (here 0.625 ms, the largest allowed).", "The edges of the plate stay at 300 K. The diffusivity is 4 mm²/s."]],
      ["h", "Results"],
      ["fig", "heat-snapshots.png", "Four temperature maps showing the hot disk spreading into the plate", "Temperature computed by the solver. In 188 ms the peak falls from 700 K to 594 K."],
      ["h", "Try it"],
      ["demo", "heat", "The same scheme and the same numbers as the C++ code, rewritten in JavaScript to run in your browser."],
      ["h", "Is it right?"],
      ["p", "The temperature at the centre of a cooling disk has an exact formula, as long as the heat has not reached the edges in a way that matters there. The solver can be compared with it."],
      ["fig", "heat-check.png", "Centre temperature from the solver and the exact solution, and their difference, which stays within about 1 K", "The solver follows the exact solution, with a largest difference of 1.0 K after a drop of 105 K."],
      ["nums", [["1.0 K", "largest error at the centre"], ["10,000", "cells"], ["300", "time steps, in about 0.01 s"]]],
      ["h", "Limits"],
      ["list", ["On this square grid the disk has a staircase edge, so its area is 0.6% too small.", "At the largest stable time step, the error shows a small step-to-step ripple. Halving the step keeps the largest error below 0.9 K.", "One material, constant properties, two dimensions."]]
    ]
  },
  {
    title: "Reduced-order models and turbulence forecasting",
    id: "reduced-order-models",
    date: "2026",
    year: 2026,
    short: "Lighter models for fluid flows, a digital twin of a casting ladle, and forecasts of turbulent signals.",
    status: "Completed",
    topics: ["Scientific ML"],
    text: "Intrusive and non-intrusive POD models, a digital twin of a casting ladle, and turbulent signals forecast with RNN, GRU, LSTM and Transformer networks. Work from the AI/ML for Fluids cohort.",
    tools: ["POD", "LSTM", "Transformer", "Python"],
    links: [],
    art: "modes"
  },
  {
    title: "Storing heat in wax that melts",
    id: "thermal-storage",
    date: "2021 – 2025",
    year: 2025,
    short: "My PhD: how metal foams and fins help heat enter a wax that melts, by simulation and by experiment.",
    result: "Model validated against measurements, three conference papers",
    status: "Completed",
    live: true,
    topics: ["Heat transfer", "Experiments"],
    text: "My PhD. Wax stores a lot of heat by melting, but heat travels through it slowly. I simulated and measured how metal foams and fins speed up the melting.",
    points: [
      "Transient 3D simulations in ANSYS Fluent, with melting and heat transfer coupled.",
      "Laboratory tests with thermocouples and infrared thermography to validate the simulations.",
      "Research stay at the University of Cincinnati in 2024."
    ],
    lead: "My PhD at LEMTA, Nancy, on how metal foams and fins help heat enter a wax that melts, studied by simulation and by experiment.",
    tools: ["ANSYS Fluent", "Enthalpy-porosity method", "Infrared thermography", "Thermocouples"],
    links: [["Thesis page", "https://doctorat.univ-lorraine.fr/fr/soutenances/el-hanafi-abderrahmane"], ["Paper on fins, 2024", "https://doi.org/10.1088/1742-6596/2766/1/012005"], ["Paper on the enclosure, 2023", "https://doi.org/10.1615/IHTC17.430-100"]],
    art: "melting",
    page: [
      ["h", "The problem"],
      ["p", "A material that melts absorbs a lot of heat at an almost constant temperature. This makes it a good heat store. But waxes conduct heat badly: the layer already melted slows down the heat that must reach the rest."],
      ["h", "See it: wax with and without a metal foam"],
      ["demo", "melting", "A simplified model solved live in your browser, made for this page. It contains conduction only, with a metal 60 times more conductive than the wax. The simulations of the thesis are 3D and more complete."],
      ["h", "The method"],
      ["list", ["Simulation: transient 3D models in ANSYS Fluent with the enthalpy-porosity method, which treats the melting zone as a porous medium that opens as the wax melts.", "Experiment: paraffin RT-42 heated in the laboratory, followed with thermocouples and infrared thermography.", "Comparison: the melted fraction measured over time is used to validate the model."]],
      ["h", "What the fins showed"],
      ["list", ["The model was validated against the measured melted fraction for two fin lengths.", "Conduction and the movement of the liquid wax both matter, and the length of the fins changes the balance between them.", "A dimensionless number is proposed to describe the effect of the fins on heat transfer."]]
    ]
  },
  {
    title: "Charging and discharging a heat store",
    id: "cincinnati",
    date: "Apr – Jul 2024",
    year: 2024,
    short: "PhD exchange at the University of Cincinnati, United States: heat transfer in a wax inside a metal foam, as it melts and solidifies.",
    result: "Four months of experiments and simulation",
    status: "Completed",
    topics: ["Heat transfer", "Experiments"],
    text: "",
    tools: [],
    links: [],
    art: "heat"
  },
  {
    title: "Validation of a thermal-hydraulics code",
    id: "framatome",
    date: "2020",
    year: 2020,
    short: "Internship at Framatome, Lyon: comparison of a calculation code with experiments, and checking tools in Python.",
    status: "Completed",
    topics: ["Heat transfer"],
    text: "",
    tools: [],
    links: [],
    art: "parity"
  },
  {
    title: "Adaptive wing of an A320",
    id: "a320-wing",
    date: "2019",
    year: 2019,
    short: "Internship at IMFT with Airbus, Toulouse: unsteady simulation of a wing that changes shape, in transonic flow.",
    status: "Completed",
    topics: ["Aerodynamics"],
    text: "",
    tools: [],
    links: [],
    art: "wing"
  }
];
