/* eslint-disable @typescript-eslint/no-explicit-any */
import { Home, Tractor, GraduationCap, School, BookOpen, Landmark, Library } from "lucide-react";

export interface Department {
    id: string;
    name: string;
    shortDesc: string;
    icon: any;
    courses: string[];
    longDesc: string;
}

export const departmentsData: Department[] = [
    {
        id: "gram-seva-mandir",
        name: "Gram Seva Mandir",
        shortDesc: "Dedicated to rural service and community development through education and social work.",
        icon: Landmark,
        courses: ["Rural Development Program", "Community Service Training", "Social Work Certificate"],
        longDesc: "Gram Seva Mandir is the founding pillar of GSM Nardipur, committed to serving rural communities through education, social upliftment, and grassroots development initiatives since 1960."
    },
    {
        id: "mahila-gram-vidhyapith",
        name: "Mahila Gram Vidhyapith",
        shortDesc: "Empowering women through higher education — BRS, BBA, MBA, and BCA programs.",
        icon: GraduationCap,
        courses: ["Bachelor of Rural Study (BRS)", "BBA (General)", "MBA (General)", "BCA (General)"],
        longDesc: "Mahila Gram Vidhyapith Nardipur is a pioneering institution dedicated to the empowerment of rural women through quality higher education. We offer undergraduate and postgraduate programs focused on rural science, business, and computer applications."
    },
    {
        id: "bhagini-vidhyalay",
        name: "Bhagini Vidhyalay",
        shortDesc: "Secondary and higher secondary education nurturing students from 9th to 12th standard.",
        icon: School,
        courses: ["Secondary Education (SSC - 9th & 10th)", "Higher Secondary Education (HSC - 11th & 12th)", "Vocational Studies"],
        longDesc: "Bhagini Vidhyalay provides a strong academic foundation at the secondary and higher secondary level. With a focus on holistic development, the school prepares students for higher education and professional life."
    },
    {
        id: "br-maheta-uttar-buniyadi-vidhyalay",
        name: "B.R. Maheta Uttar Buniyadi Vidhyalay",
        shortDesc: "Basic education rooted in Gandhian values, focusing on practical and vocational learning.",
        icon: BookOpen,
        courses: ["Buniyadi Education Program", "Vocational Training", "Life Skills Development"],
        longDesc: "Named after the visionary B.R. Maheta, this school follows the Buniyadi (basic) education philosophy inspired by Mahatma Gandhi. It emphasizes learning through productive work and character building."
    },
    {
        id: "bhatt-hvc-primary-school",
        name: "Bhatt H.V.C. Primary School",
        shortDesc: "Nurturing young minds with a strong primary education foundation from std 1 to 8.",
        icon: Home,
        courses: ["Primary Education (Std 1–5)", "Upper Primary Education (Std 6–8)", "Co-curricular Activities"],
        longDesc: "Bhatt H.V.C. Primary School provides quality primary education in a caring and stimulating environment. The school focuses on building literacy, numeracy, and values in young learners."
    },
    {
        id: "gaushala",
        name: "Gaushala",
        shortDesc: "A cow shelter promoting animal welfare, organic farming, and rural sustainability.",
        icon: Tractor,
        courses: ["Animal Husbandry Training", "Organic Farming Workshop", "Dairy Management Certificate"],
        longDesc: "The Gaushala at GSM Nardipur is dedicated to the care and welfare of cows, promoting organic farming, natural dairy practices, and sustainable rural livelihoods in alignment with Indian cultural values."
    },
    {
        id: "library",
        name: "Library",
        shortDesc: "A rich repository of knowledge supporting academic research and lifelong learning.",
        icon: Library,
        courses: ["Library & Information Science", "Digital Resource Access", "Research Assistance Program"],
        longDesc: "The GSM Nardipur Library is a central hub of knowledge with an extensive collection of books, journals, and digital resources. It supports students, faculty, and researchers across all departments."
    },
];
