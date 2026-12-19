import type {
    ApplicationSchedule,
    StageOutcomes,
} from "@/lib/applications-api";

export const APPLICANT_STAGES = [
    "New",
    "Screening",
    "Interview",
    "Offer",
    "Hired",
    "Rejected",
] as const;

export type ApplicantStage = (typeof APPLICANT_STAGES)[number];

export type ApplicantExperience = {
    title: string;
    company: string;
    period: string;
    summary: string;
};

export type ApplicantEducation = {
    school: string;
    degree: string;
    period: string;
};

export type ApplicantTimelineEntry = {
    date: string;
    label: string;
    detail: string;
};

export type RecruiterApplicant = {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    company: string;
    location: string;
    stage: ApplicantStage;
    applied: string;
    source: string;
    summary: string;
    skills: string[];
    experience: ApplicantExperience[];
    education: ApplicantEducation[];
    resume: string;
    portfolio?: string;
    coverLetter: string;
    timeline: ApplicantTimelineEntry[];
    schedule?: ApplicationSchedule;
    outcomes?: StageOutcomes;
};

export const seedApplicants: RecruiterApplicant[] = [
    {
        id: "cand-maya-chen",
        name: "Maya Chen",
        email: "maya.chen@example.com",
        phone: "+1 (415) 555-0138",
        role: "Software Engineering Intern",
        company: "CloudPeak Systems",
        location: "San Francisco, CA",
        stage: "New",
        applied: "2 days ago",
        source: "LinkedIn",
        summary:
            "Computer science student with two shipped side projects and a strong foundation in TypeScript and React. Looking for a team where she can grow into a full-stack engineer.",
        skills: ["TypeScript", "React", "Node.js", "PostgreSQL"],
        experience: [
            {
                title: "Frontend Intern",
                company: "BrightLabs",
                period: "Jun 2026 - Sep 2026",
                summary:
                    "Built reusable dashboard components and improved page load time by 28%.",
            },
            {
                title: "Open Source Contributor",
                company: "Next.js community",
                period: "2025 - Present",
                summary:
                    "Contributed documentation fixes and small accessibility improvements.",
            },
        ],
        education: [
            {
                school: "University of California, Berkeley",
                degree: "BSc Computer Science",
                period: "2023 - 2027",
            },
        ],
        resume: "maya-chen-resume.pdf",
        portfolio: "mayachen.dev",
        coverLetter:
            "I have been following CloudPeak for a while and would love to contribute to the platform team. My recent internship gave me hands-on experience shipping production React features, and I am eager to keep learning.",
        timeline: [
            {
                date: "2 days ago",
                label: "Application received",
                detail: "Applied through LinkedIn.",
            },
            {
                date: "2 days ago",
                label: "Resume parsed",
                detail: "Profile matched the internship requirements.",
            },
        ],
    },
    {
        id: "cand-jordan-lee",
        name: "Jordan Lee",
        email: "jordan.lee@example.com",
        phone: "+1 (646) 555-0172",
        role: "Frontend Developer",
        company: "TechNova Solutions",
        location: "New York, NY",
        stage: "Screening",
        applied: "3 days ago",
        source: "Company website",
        summary:
            "Frontend developer with four years of experience building design systems and data-heavy dashboards. Comfortable owning features end to end.",
        skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Testing"],
        experience: [
            {
                title: "Frontend Developer",
                company: "Northstar Analytics",
                period: "2023 - Present",
                summary:
                    "Led the migration to the App Router and cut bundle size by 35%.",
            },
            {
                title: "Junior Developer",
                company: "Pixelworks",
                period: "2021 - 2023",
                summary:
                    "Built marketing pages and internal tooling for the support team.",
            },
        ],
        education: [
            {
                school: "New York University",
                degree: "BSc Information Systems",
                period: "2017 - 2021",
            },
        ],
        resume: "jordan-lee-resume.pdf",
        portfolio: "jordanlee.design",
        coverLetter:
            "Your frontend role lines up with the work I enjoy most: performance, accessible components and clean architecture. I would love to bring that focus to TechNova.",
        timeline: [
            {
                date: "3 days ago",
                label: "Application received",
                detail: "Applied through the company website.",
            },
            {
                date: "1 day ago",
                label: "Moved to screening",
                detail: "Portfolio review completed by the hiring team.",
            },
        ],
    },
    {
        id: "cand-priya-nair",
        name: "Priya Nair",
        email: "priya.nair@example.com",
        phone: "+1 (512) 555-0194",
        role: "UI/UX Designer",
        company: "Creative Pixel",
        location: "Austin, TX",
        stage: "Interview",
        applied: "5 days ago",
        source: "Referral",
        summary:
            "Product designer focused on research-led interfaces. Has shipped design systems for two B2B SaaS products and enjoys partnering closely with engineers.",
        skills: ["Figma", "Design systems", "User research", "Prototyping"],
        experience: [
            {
                title: "Product Designer",
                company: "Loop Health",
                period: "2022 - Present",
                summary:
                    "Owned the design system and led usability testing for the patient portal.",
            },
        ],
        education: [
            {
                school: "Rhode Island School of Design",
                degree: "BFA Graphic Design",
                period: "2016 - 2020",
            },
        ],
        resume: "priya-nair-resume.pdf",
        portfolio: "priyanair.com",
        coverLetter:
            "I care about the small details that make a product feel effortless. Creative Pixel's focus on craft is exactly the environment where I do my best work.",
        timeline: [
            {
                date: "5 days ago",
                label: "Application received",
                detail: "Referred by a current designer.",
            },
            {
                date: "3 days ago",
                label: "Portfolio review",
                detail: "Design lead approved the case studies.",
            },
            {
                date: "1 day ago",
                label: "Interview scheduled",
                detail: "First-round interview booked for Thursday.",
            },
        ],
    },
    {
        id: "cand-tom-becker",
        name: "Tom Becker",
        email: "tom.becker@example.com",
        phone: "+1 (206) 555-0116",
        role: "Product Manager",
        company: "InnovateX",
        location: "Seattle, WA",
        stage: "Offer",
        applied: "6 days ago",
        source: "LinkedIn",
        summary:
            "Product manager with a background in analytics and marketplace products. Known for turning ambiguous problems into tight, measurable roadmaps.",
        skills: ["Roadmapping", "Analytics", "Discovery", "A/B testing"],
        experience: [
            {
                title: "Senior Product Manager",
                company: "Marketline",
                period: "2021 - Present",
                summary:
                    "Grew activation by 22% through onboarding experiments and clearer pricing.",
            },
            {
                title: "Product Analyst",
                company: "Wavelength",
                period: "2018 - 2021",
                summary:
                    "Built the experimentation practice and reporting toolkit.",
            },
        ],
        education: [
            {
                school: "University of Washington",
                degree: "MBA",
                period: "2016 - 2018",
            },
        ],
        resume: "tom-becker-resume.pdf",
        coverLetter:
            "I am excited about the scope of this role and the chance to work with a product team that ships quickly without losing sight of quality.",
        timeline: [
            {
                date: "6 days ago",
                label: "Application received",
                detail: "Applied through LinkedIn.",
            },
            {
                date: "4 days ago",
                label: "Hiring manager screen",
                detail: "Strong product sense and clear communication.",
            },
            {
                date: "1 day ago",
                label: "Offer sent",
                detail: "Offer package shared with the candidate.",
            },
        ],
    },
    {
        id: "cand-ayesha-rahman",
        name: "Ayesha Rahman",
        email: "ayesha.rahman@example.com",
        phone: "+880 1712 555 019",
        role: "HR Executive",
        company: "PeopleFirst Group",
        location: "Dhaka, Bangladesh",
        stage: "New",
        applied: "1 day ago",
        source: "Job board",
        summary:
            "People operations generalist with experience in high-volume recruiting and onboarding for distributed teams.",
        skills: ["Recruiting", "Onboarding", "HRIS", "Employee relations"],
        experience: [
            {
                title: "People Operations Associate",
                company: "TalentBridge",
                period: "2024 - Present",
                summary:
                    "Coordinated interviews for 40+ open roles and rebuilt the onboarding checklist.",
            },
        ],
        education: [
            {
                school: "University of Dhaka",
                degree: "BBA Human Resource Management",
                period: "2019 - 2023",
            },
        ],
        resume: "ayesha-rahman-resume.pdf",
        coverLetter:
            "I enjoy building processes that make candidates and new hires feel supported. PeopleFirst's values stood out to me immediately.",
        timeline: [
            {
                date: "1 day ago",
                label: "Application received",
                detail: "Applied through a job board.",
            },
        ],
    },
    {
        id: "cand-daniel-kim",
        name: "Daniel Kim",
        email: "daniel.kim@example.com",
        phone: "+1 (503) 555-0147",
        role: "DevOps Engineer",
        company: "NexGen Cloud",
        location: "Portland, OR",
        stage: "Interview",
        applied: "1 week ago",
        source: "Referral",
        summary:
            "Platform engineer who enjoys reducing operational toil. Strong with Kubernetes, observability and cost optimization.",
        skills: ["Kubernetes", "Terraform", "AWS", "Observability", "Go"],
        experience: [
            {
                title: "Senior DevOps Engineer",
                company: "Streamline",
                period: "2022 - Present",
                summary:
                    "Reduced cloud spend by 18% and cut deploy times from 25 to 6 minutes.",
            },
            {
                title: "Systems Engineer",
                company: "Cloudfield",
                period: "2019 - 2022",
                summary:
                    "Owned CI/CD and incident response for a multi-region platform.",
            },
        ],
        education: [
            {
                school: "Oregon State University",
                degree: "BSc Computer Science",
                period: "2015 - 2019",
            },
        ],
        resume: "daniel-kim-resume.pdf",
        coverLetter:
            "Reliable infrastructure is a product feature. I would love to help NexGen Cloud make deployments boring in the best possible way.",
        timeline: [
            {
                date: "1 week ago",
                label: "Application received",
                detail: "Referred by an infrastructure engineer.",
            },
            {
                date: "3 days ago",
                label: "Technical screen",
                detail: "Discussed platform reliability and incident tooling.",
            },
            {
                date: "1 day ago",
                label: "Interview scheduled",
                detail: "Systems design interview booked.",
            },
        ],
    },
    {
        id: "cand-sofia-martinez",
        name: "Sofia Martinez",
        email: "sofia.martinez@example.com",
        phone: "+1 (305) 555-0128",
        role: "Data Analyst",
        company: "DataBridge Inc.",
        location: "Miami, FL",
        stage: "Screening",
        applied: "1 week ago",
        source: "LinkedIn",
        summary:
            "Analyst with a knack for translating messy data into clear decisions. Fluent in SQL and dashboard storytelling.",
        skills: ["SQL", "Python", "Tableau", "Experimentation"],
        experience: [
            {
                title: "Data Analyst",
                company: "Harbor Retail",
                period: "2023 - Present",
                summary:
                    "Built the weekly retention dashboard used by the leadership team.",
            },
        ],
        education: [
            {
                school: "University of Miami",
                degree: "BSc Statistics",
                period: "2019 - 2023",
            },
        ],
        resume: "sofia-martinez-resume.pdf",
        coverLetter:
            "I like questions that start with 'why did this change?' and end with a decision. DataBridge's analytics culture sounds like a great fit.",
        timeline: [
            {
                date: "1 week ago",
                label: "Application received",
                detail: "Applied through LinkedIn.",
            },
            {
                date: "2 days ago",
                label: "Moved to screening",
                detail: "Take-home analytics exercise sent.",
            },
        ],
    },
    {
        id: "cand-ravi-patel",
        name: "Ravi Patel",
        email: "ravi.patel@example.com",
        phone: "+91 98200 555 014",
        role: "Backend Developer",
        company: "CodeCraft Ltd.",
        location: "Ahmedabad, India",
        stage: "New",
        applied: "2 days ago",
        source: "Company website",
        summary:
            "Backend developer who enjoys API design and database performance. Has worked on payment and booking systems.",
        skills: ["Node.js", "PostgreSQL", "Redis", "API design"],
        experience: [
            {
                title: "Backend Developer",
                company: "Fintrail",
                period: "2022 - Present",
                summary:
                    "Designed idempotent payment endpoints handling 2M requests per day.",
            },
        ],
        education: [
            {
                school: "Nirma University",
                degree: "B.Tech Computer Engineering",
                period: "2018 - 2022",
            },
        ],
        resume: "ravi-patel-resume.pdf",
        coverLetter:
            "I appreciate teams that treat API design as a craft. I would be excited to contribute to CodeCraft's platform work.",
        timeline: [
            {
                date: "2 days ago",
                label: "Application received",
                detail: "Applied through the company website.",
            },
        ],
    },
    {
        id: "cand-emma-wilson",
        name: "Emma Wilson",
        email: "emma.wilson@example.com",
        phone: "+1 (312) 555-0163",
        role: "Senior Product Designer",
        company: "Nova Labs",
        location: "Chicago, IL",
        stage: "Hired",
        applied: "2 weeks ago",
        source: "Referral",
        summary:
            "Senior product designer with a decade of experience in B2B tools. Joined the team and is currently ramping up on the design system.",
        skills: ["Product strategy", "Design systems", "Research", "Mentoring"],
        experience: [
            {
                title: "Senior Product Designer",
                company: "Craftbase",
                period: "2020 - 2026",
                summary:
                    "Led design for the collaboration suite and mentored three designers.",
            },
        ],
        education: [
            {
                school: "School of the Art Institute of Chicago",
                degree: "BFA Visual Communication",
                period: "2012 - 2016",
            },
        ],
        resume: "emma-wilson-resume.pdf",
        portfolio: "emmawilson.studio",
        coverLetter:
            "I am looking for a team that values depth over speed. Nova Labs' approach to product craft has been on my radar for a long time.",
        timeline: [
            {
                date: "2 weeks ago",
                label: "Application received",
                detail: "Referred by the design director.",
            },
            {
                date: "1 week ago",
                label: "Interview completed",
                detail: "Portfolio review and team panel went well.",
            },
            {
                date: "3 days ago",
                label: "Offer accepted",
                detail: "Start date confirmed for next month.",
            },
        ],
    },
    {
        id: "cand-lucas-brown",
        name: "Lucas Brown",
        email: "lucas.brown@example.com",
        phone: "+1 (720) 555-0185",
        role: "Growth Marketing Manager",
        company: "Nova Labs",
        location: "Denver, CO",
        stage: "Rejected",
        applied: "2 weeks ago",
        source: "LinkedIn",
        summary:
            "Growth marketer with paid acquisition experience. Not moving forward because the team needs deeper lifecycle marketing experience.",
        skills: ["Paid acquisition", "SEO", "Lifecycle", "Analytics"],
        experience: [
            {
                title: "Growth Marketing Manager",
                company: "Orbit",
                period: "2021 - 2026",
                summary:
                    "Managed a $40k monthly acquisition budget across search and social.",
            },
        ],
        education: [
            {
                school: "University of Colorado Boulder",
                degree: "BA Marketing",
                period: "2015 - 2019",
            },
        ],
        resume: "lucas-brown-resume.pdf",
        coverLetter:
            "I have spent the last five years helping early-stage teams find repeatable acquisition channels and would love to do the same here.",
        timeline: [
            {
                date: "2 weeks ago",
                label: "Application received",
                detail: "Applied through LinkedIn.",
            },
            {
                date: "1 week ago",
                label: "Decision made",
                detail: "Rejected after the hiring manager review.",
            },
        ],
    },
];
