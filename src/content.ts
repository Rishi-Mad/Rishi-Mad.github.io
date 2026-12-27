// Every fact about Rishi that the site shows lives in this file.
// The windows and the terminal both read from it, so edit it here once.

export type FolderId = 'silicon' | 'embedded'

export type Project = {
  slug: string
  folder: FolderId
  title: string
  status: string
  built: string
  summary: string
  points: string[]
}

export const person = {
  name: 'Rishi Madipalli',
  headline: 'I design and verify digital hardware.',
  intro:
    'I study computer engineering at Purdue University. ASIC design and verification is the work I want to do, and embedded systems is where I want to go next.',
  facts: [
    ['School', 'Purdue University, computer engineering, May 2028'],
    ['Focus', 'ASIC design and verification'],
    ['Next', 'Embedded systems'],
    ['Now', 'Verification engineer, System on Chip Extension Technologies (SoCET)'],
    ['Team', 'Autonomous Motorsport Purdue'],
    [
      'Courses',
      'Computer Design & Prototyping, ASIC Design Lab, Digital System Design, Operating Systems Engineering, Microprocessor Systems & Interfacing, Data Structures & Algorithms, Advanced C Programming',
    ],
  ],
}

export const skills = [
  ['Verification', 'UVM, SVA, constrained-random, functional coverage, reference models'],
  ['Languages', 'SystemVerilog, VHDL, C, C++, Python, ARM and RISC-V assembly, Tcl, Bash'],
  ['Tools', 'Questa/ModelSim, Synopsys Design Compiler, Verilator, Vivado, OpenLane, GTKWave, Git, Linux'],
]

export const contacts = [
  { label: 'Email', text: 'rishimadipalli@gmail.com', href: 'mailto:rishimadipalli@gmail.com' },
  { label: 'GitHub', text: 'github.com/Rishi-Mad', href: 'https://github.com/Rishi-Mad' },
  {
    label: 'LinkedIn',
    text: 'linkedin.com/in/rishi-madipalli-123a89289',
    href: 'https://www.linkedin.com/in/rishi-madipalli-123a89289/',
  },
]

export const folders: Record<FolderId, { title: string; about: string }> = {
  silicon: { title: 'Silicon', about: 'ASIC design and verification.' },
  embedded: { title: 'Embedded', about: 'Boards, batteries and microcontrollers.' },
}

export const projects: Project[] = [
  {
    slug: 'cdc-fifo',
    folder: 'silicon',
    title: 'Async FIFO verification',
    status: 'SoCET, since August 2026',
    built: 'SystemVerilog, UVM, SVA, Questa',
    summary: 'A UVM testbench for a FIFO that passes data between two unrelated clocks.',
    points: [
      'Verified an async CDC FIFO with dual UVM agents and 6 SVAs.',
      'Checked 7,742 words with 0 mismatches and reached 100% functional coverage.',
      'Ran 3 directed and 9 constrained-random runs, across 3 seeds and 3 clock ratios.',
    ],
  },
  {
    slug: 'vector-core',
    folder: 'silicon',
    title: 'Vector core verification',
    status: 'SoCET, since August 2026',
    built: 'SystemVerilog, UVM, C++, DPI-C',
    summary: 'UVM environments for 2 units of a 16-lane BF16 vector core.',
    points: [
      'Checked the hardware against a C++/DPI-C model.',
      'Reached 95.7% and 92.3% functional coverage on the two units.',
      'Exposed 2 RTL bugs, in stall handling and rounding.',
    ],
  },
  {
    slug: 'vga-pong',
    folder: 'silicon',
    title: 'VGA Pong chip',
    status: 'Purdue STARS, January to May 2026',
    built: 'SystemVerilog, Yosys, OpenLane 2, SkyWater 130 nm',
    summary: 'A two-player VGA Pong ASIC, taken from RTL to GDSII.',
    points: [
      'Designed the FSM-controlled physics, collision detection and 640×480 pixel generation at 60 Hz.',
      'Demonstrated live gameplay on an FPGA driving a monitor.',
      'Fit 827 cells in a 160×100 µm tile at 40 MHz, with no setup or hold violations across 9 corners.',
      'Finished with clean Magic DRC and LVS.',
    ],
  },
  {
    slug: 'systolic-array',
    folder: 'silicon',
    title: 'Systolic array',
    status: 'February to April 2026',
    built: 'SystemVerilog',
    summary: 'The control and data-movement subsystem for a 64-PE (8×8) systolic array with custom FP8 MAC units.',
    points: [
      'Coordinated 64-bit AHB subordinate requests against pipelined SRAM buffers, so the array never stalls.',
      'Scheduled input streaming, weight loading, array execution and output capture to avoid pipeline bubbles and SRAM bank conflicts.',
      'Supports ReLU, Leaky ReLU, Binary and Identity activations.',
      'Completes an 8×8 FP8 matrix multiplication in 38 cycles at 100 MHz and sustains 128+ consecutive inputs.',
      'Tested NaN, infinity and AHB error cases in Questa.',
    ],
  },
  {
    slug: 'usb-peripheral',
    folder: 'silicon',
    title: 'USB full-speed peripheral',
    status: 'October to December 2026',
    built: 'SystemVerilog',
    summary: 'A 12 Mb/s USB peripheral targeting 100 MHz.',
    points: [
      'Designed it with a pipelined 32-bit AHB subordinate, a 64-byte FIFO and memory-mapped registers.',
      'Built TX and RX FSMs that support NRZI, bit stuffing, CRC-5 and CRC-16.',
      'Developed self-checking testbenches with 10 directed scenarios, covering packet transfers in both directions, AHB transactions, payload integrity, protocol timing and CRC/PID errors.',
    ],
  },
  {
    slug: 'ddr3-controller',
    folder: 'silicon',
    title: 'DDR3 memory controller',
    status: 'In progress, since September 2026',
    built: 'SystemVerilog, AXI4, UVM',
    summary: 'A DDR3 SDRAM controller with an AXI4 subordinate.',
    points: [
      'Implementing split read and write paths, address mapping, request tables and RAW hazard tracking.',
      'Implementing per-bank state, refresh and timing-aware scheduling.',
      'Building a UVM constrained-random environment with AXI and DDR3 agents, SVA, scoreboards and functional coverage.',
    ],
  },
  {
    slug: 'dijkstra-accelerator',
    folder: 'silicon',
    title: 'Dijkstra accelerator',
    status: 'Vertically Integrated Projects, August to December 2025',
    built: 'RISC-V assembly, custom hardware',
    summary: 'A hardware accelerator for Dijkstra’s shortest-path algorithm on a RISC-V SoC.',
    points: [
      'Wrote the algorithm in RISC-V assembly first to set the performance baseline.',
      'Moved the hot routine into hardware to target the dominant cycle cost.',
      'Cut total execution 15%, from 2,884 to 2,465 cycles.',
      'Cut the instruction count 7%, from 921 to 858.',
    ],
  },
  {
    slug: 'race-car-power',
    folder: 'embedded',
    title: 'Race car power and protection',
    status: 'Autonomous Motorsport Purdue, since January 2025',
    built: 'PCB design, battery management',
    summary: 'Electrical protection and power management for an autonomous race car.',
    points: [
      'Designed and built an anti-spark circuit board, then checked it on an oscilloscope.',
      'Built a battery pack with a battery management system and modules that come out for service.',
      'Ran fault-injection and endurance tests under load.',
    ],
  },
  {
    slug: 'hospital-cable-tester',
    folder: 'embedded',
    title: 'Hospital cable tester',
    status: 'EPICS, January to May 2025',
    built: 'Arduino, actuators',
    summary: 'A rig that wears out hospital equipment cables on purpose, made with IU Health Arnett Hospital.',
    points: [
      'Wrote the microcontroller code that drives the stress tests.',
      'Built actuator fixtures that imitate cable fatigue.',
      'Made a spring-based retraction system that takes strain off the cable.',
    ],
  },
]

export const projectsIn = (folder: FolderId) => projects.filter((p) => p.folder === folder)
