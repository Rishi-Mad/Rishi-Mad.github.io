// Every fact about Rishi that the site shows lives in this file.
// The windows and the terminal both read from it, so edit it here once.

export type FolderId = 'silicon' | 'embedded' | 'software'

export type Project = {
  slug: string
  folder: FolderId
  title: string
  status: string
  built: string
  summary: string
  points: string[]
  link?: string
}

export const person = {
  name: 'Rishi Madipalli',
  headline: 'I design and verify digital hardware.',
  intro:
    'I study computer engineering at Purdue University. ASIC design and verification is the work I want to do, and embedded systems is where I want to go next.',
  facts: [
    ['School', 'Purdue University, computer engineering'],
    ['Focus', 'ASIC design and verification'],
    ['Next', 'Embedded systems'],
    ['Research', 'System on Chip Extension Technologies (SoCET)'],
    ['Team', 'Autonomous Motorsport Purdue'],
    ['Before', 'Software engineering intern, Fisker IT, summer 2025'],
  ],
}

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
  silicon: { title: 'Silicon', about: 'Accelerators and processors.' },
  embedded: { title: 'Embedded', about: 'Boards, batteries and microcontrollers.' },
  software: { title: 'Software', about: 'Programs that run on somebody else’s chip.' },
}

export const projects: Project[] = [
  {
    slug: 'dijkstra-accelerator',
    folder: 'silicon',
    title: 'Dijkstra accelerator',
    status: 'SoCET research, since August 2025',
    built: 'Custom digital hardware, assembly baseline',
    summary:
      'A hardware accelerator for Dijkstra’s shortest-path algorithm, built with Purdue’s System on Chip Extension Technologies group.',
    points: [
      'Leads the design of the accelerator, from algorithm to timing-aware architecture.',
      'Wrote the algorithm in assembly first, so the hardware has a baseline to beat.',
      'Compared runtime, energy and area across several configurations.',
      'Documented the design method and verification results for the rest of the system.',
    ],
  },
  {
    slug: 'riscv-simulator',
    folder: 'silicon',
    title: 'RISC-V CPU simulator',
    status: 'In progress, private repo',
    built: 'C, RISC-V assembly',
    summary: 'A CPU simulator that models a five-stage pipeline: fetch, decode, execute, memory and writeback.',
    points: [
      'Detects data and control hazards.',
      'Accepts custom RISC-V instructions.',
      'Steps through a program one instruction at a time and shows the registers.',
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
  {
    slug: 'chess-engine',
    folder: 'software',
    title: 'Chess engine',
    status: 'In progress',
    built: 'C11',
    summary: 'A chess engine built on 64-bit bitboards and tuned for speed.',
    points: [
      'Generates legal moves and checks them with perft counts.',
      'Uses Zobrist hashing to recognize repeated positions.',
      'Scores positions on piece placement, pawn structure and king safety.',
    ],
  },
  {
    slug: 'neo-alexandria',
    folder: 'software',
    title: 'Neo Alexandria',
    status: 'In progress',
    built: 'Python, TypeScript',
    summary: 'A knowledge base that takes in documents and finds related ones.',
    points: ['Combines vector and keyword search.', 'Explains why it recommends each document.'],
    link: 'https://github.com/ram-tewari/neo-alexandria',
  },
  {
    slug: 'fit-friend',
    folder: 'software',
    title: 'Fit Friend',
    status: 'Finished',
    built: 'Python, React, Flask, MediaPipe',
    summary: 'Watches a workout video, scores the form and counts the reps.',
    points: ['Tracks 33 body landmarks and computes joint angles.', 'Exports a report with the key frames.'],
    link: 'https://github.com/Rishi-Mad/Fit-Friend',
  },
  {
    slug: 'study-pal',
    folder: 'software',
    title: 'Study Pal',
    status: 'Finished',
    built: 'Python, Flask, React, TypeScript',
    summary: 'Turns study material into summaries, flashcards and quizzes.',
    points: ['Summarizes text with T5.', 'Answers questions about diagrams with BLIP.'],
    link: 'https://github.com/Rishi-Mad/Study-Pal',
  },
]

export const projectsIn = (folder: FolderId) => projects.filter((p) => p.folder === folder)
