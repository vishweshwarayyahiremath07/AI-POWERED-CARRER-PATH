import { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Building2, BookOpenText } from 'lucide-react';

type CareerDetail = {
  id: string;
  title: string;
  summary: string;
  category: string;
  skills: string[];
  courses: { name: string; provider: string; url: string }[];
  companies: { name: string; url: string }[];
};

const CAREER_DATA: Record<string, CareerDetail> = {
  'ui-ux-designer': {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    summary:
      'Create intuitive and delightful user experiences by combining user research, interaction design, and visual design.',
    category: 'Design',
    skills: ['Wireframing', 'Prototyping', 'User Research', 'Figma', 'Design Systems'],
    courses: [
      { name: 'Google UX Design Professional Certificate', provider: 'Coursera', url: 'https://www.coursera.org/professional-certificates/google-ux-design' },
      { name: 'User Experience Design Essentials', provider: 'Udemy', url: 'https://www.udemy.com/course/ui-ux-web-design-using-adobe-xd/' },
      { name: 'Interaction Design Specialization', provider: 'Coursera', url: 'https://www.coursera.org/specializations/interaction-design' }
    ],
    companies: [
      { name: 'Adobe', url: 'https://www.adobe.com/careers.html' },
      { name: 'Figma', url: 'https://www.figma.com/careers/' },
      { name: 'Google', url: 'https://careers.google.com/' }
    ]
  },
  'software-engineer': {
    id: 'software-engineer',
    title: 'Software Engineer',
    summary: 'Design, build, and maintain scalable software systems and applications.',
    category: 'Technology',
    skills: ['Programming', 'Data Structures', 'System Design'],
    courses: [
      { name: 'CS50x: Computer Science', provider: 'edX', url: 'https://www.edx.org/cs50' },
      { name: 'Algorithms, Part I', provider: 'Coursera', url: 'https://www.coursera.org/learn/algorithms-part1' },
      { name: 'System Design Primer', provider: 'GitHub', url: 'https://github.com/donnemartin/system-design-primer' }
    ],
    companies: [
      { name: 'Microsoft', url: 'https://careers.microsoft.com/' },
      { name: 'Amazon', url: 'https://www.amazon.jobs/' },
      { name: 'Meta', url: 'https://www.metacareers.com/' }
    ]
  },
  'data-scientist': {
    id: 'data-scientist',
    title: 'Data Scientist',
    summary: 'Analyze complex data to generate insights and build predictive models.',
    category: 'Technology',
    skills: ['Python', 'Statistics', 'Machine Learning'],
    courses: [
      { name: 'Machine Learning', provider: 'Coursera (Stanford)', url: 'https://www.coursera.org/learn/machine-learning' },
      { name: 'Applied Data Science with Python', provider: 'Coursera', url: 'https://www.coursera.org/specializations/data-science-python' },
      { name: 'Deep Learning Specialization', provider: 'Coursera', url: 'https://www.coursera.org/specializations/deep-learning' }
    ],
    companies: [
      { name: 'Netflix', url: 'https://jobs.netflix.com/' },
      { name: 'Airbnb', url: 'https://careers.airbnb.com/' },
      { name: 'Snowflake', url: 'https://www.snowflake.com/careers/' }
    ]
  }
  ,
  'marketing-manager': {
    id: 'marketing-manager',
    title: 'Marketing Manager',
    summary: 'Plan and execute marketing campaigns to grow brand awareness and demand.',
    category: 'Business',
    skills: ['SEO', 'Analytics', 'Content Strategy', 'Campaigns'],
    courses: [
      { name: 'Digital Marketing Specialization', provider: 'Coursera', url: 'https://www.coursera.org/specializations/digital-marketing' },
      { name: 'Google Analytics Certification', provider: 'Skillshop', url: 'https://skillshop.exceedlms.com/student/catalog' },
      { name: 'Content Marketing', provider: 'HubSpot Academy', url: 'https://academy.hubspot.com/' }
    ],
    companies: [
      { name: 'HubSpot', url: 'https://www.hubspot.com/careers' },
      { name: 'Salesforce', url: 'https://www.salesforce.com/company/careers/' },
      { name: 'Spotify', url: 'https://www.lifeatspotify.com/jobs' }
    ]
  },
  'civil-engineer': {
    id: 'civil-engineer',
    title: 'Civil Engineer',
    summary: 'Design and oversee construction projects like roads, bridges, and buildings.',
    category: 'Engineering',
    skills: ['Structural Analysis', 'AutoCAD', 'Project Management'],
    courses: [
      { name: 'Structural Engineering Basics', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'AutoCAD 2024 Complete', provider: 'Udemy', url: 'https://www.udemy.com/topic/autocad/' },
      { name: 'Project Management Principles', provider: 'Coursera', url: 'https://www.coursera.org/specializations/project-management' }
    ],
    companies: [
      { name: 'AECOM', url: 'https://aecom.com/careers/' },
      { name: 'WSP', url: 'https://www.wsp.com/en-us/careers' },
      { name: 'Bechtel', url: 'https://jobs.bechtel.com/' }
    ]
  },
  'nurse': {
    id: 'nurse',
    title: 'Registered Nurse',
    summary: 'Provide patient care and support physicians in medical settings.',
    category: 'Healthcare',
    skills: ['Clinical Care', 'Communication', 'Critical Thinking'],
    courses: [
      { name: 'Essentials of Nursing Leadership', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Patient Safety', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Advanced Cardiac Life Support (ACLS)', provider: 'AHA', url: 'https://cpr.heart.org/' }
    ],
    companies: [
      { name: 'Mayo Clinic', url: 'https://jobs.mayoclinic.org/' },
      { name: 'Cleveland Clinic', url: 'https://jobs.clevelandclinic.org/' },
      { name: 'Kaiser Permanente', url: 'https://www.kaiserpermanentejobs.org/' }
    ]
  },
  // Alias for ResultsPage slug
  'registered-nurse': {
    id: 'nurse',
    title: 'Registered Nurse',
    summary: 'Provide patient care and support physicians in medical settings.',
    category: 'Healthcare',
    skills: ['Clinical Care', 'Communication', 'Critical Thinking'],
    courses: [
      { name: 'Essentials of Nursing Leadership', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Patient Safety', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Advanced Cardiac Life Support (ACLS)', provider: 'AHA', url: 'https://cpr.heart.org/' }
    ],
    companies: [
      { name: 'Mayo Clinic', url: 'https://jobs.mayoclinic.org/' },
      { name: 'Cleveland Clinic', url: 'https://jobs.clevelandclinic.org/' },
      { name: 'Kaiser Permanente', url: 'https://www.kaiserpermanentejobs.org/' }
    ]
  },
  'product-manager': {
    id: 'product-manager',
    title: 'Product Manager',
    summary: 'Lead cross-functional teams to build and launch successful products.',
    category: 'Business',
    skills: ['Roadmapping', 'User Research', 'Analytics'],
    courses: [
      { name: 'Product Management Foundations', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Agile Product Owner Role', provider: 'Udemy', url: 'https://www.udemy.com/' },
      { name: 'Design Thinking', provider: 'edX', url: 'https://www.edx.org/' }
    ],
    companies: [
      { name: 'Atlassian', url: 'https://www.atlassian.com/company/careers' },
      { name: 'Google', url: 'https://careers.google.com/' },
      { name: 'Shopify', url: 'https://www.shopify.com/careers' }
    ]
  },
  'cybersecurity-analyst': {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    summary: 'Monitor and protect systems from security threats and vulnerabilities.',
    category: 'Technology',
    skills: ['Network Security', 'Threat Analysis', 'Scripting'],
    courses: [
      { name: 'Cybersecurity Analyst Professional Certificate', provider: 'IBM (Coursera)', url: 'https://www.coursera.org/professional-certificates/ibm-cybersecurity-analyst' },
      { name: 'Practical Ethical Hacking', provider: 'Udemy', url: 'https://www.udemy.com/course/practical-ethical-hacking/' },
      { name: 'Security Operations', provider: 'TryHackMe', url: 'https://tryhackme.com/' }
    ],
    companies: [
      { name: 'CrowdStrike', url: 'https://www.crowdstrike.com/careers/' },
      { name: 'Palo Alto Networks', url: 'https://jobs.paloaltonetworks.com/en/' },
      { name: 'Cisco', url: 'https://jobs.cisco.com/' }
    ]
  },
  'cloud-engineer': {
    id: 'cloud-engineer',
    title: 'Cloud Engineer',
    summary: 'Design and maintain scalable cloud infrastructure and automation.',
    category: 'Technology',
    skills: ['AWS', 'Terraform', 'Containers'],
    courses: [
      { name: 'AWS Solutions Architect', provider: 'Udemy', url: 'https://www.udemy.com/course/aws-certified-solutions-architect-associate-saa-c03/' },
      { name: 'Google Cloud Architect', provider: 'Coursera', url: 'https://www.coursera.org/professional-certificates/google-cloud-architect' },
      { name: 'Terraform on Azure/AWS', provider: 'Udemy', url: 'https://www.udemy.com/topic/terraform/' }
    ],
    companies: [
      { name: 'Amazon Web Services', url: 'https://www.amazon.jobs/en/teams/amazon-web-services' },
      { name: 'Google Cloud', url: 'https://careers.google.com/' },
      { name: 'Microsoft Azure', url: 'https://careers.microsoft.com/' }
    ]
  },
  'financial-analyst': {
    id: 'financial-analyst',
    title: 'Financial Analyst',
    summary: 'Evaluate financial data to support budgeting, forecasting, and investment decisions.',
    category: 'Finance',
    skills: ['Modeling', 'Excel/Sheets', 'Accounting'],
    courses: [
      { name: 'Finance & Quantitative Modeling', provider: 'Coursera', url: 'https://www.coursera.org/specializations/wharton-quantitative-modeling' },
      { name: 'Excel for Financial Analysis', provider: 'Udemy', url: 'https://www.udemy.com/topic/financial-analysis/' },
      { name: 'Introduction to Corporate Finance', provider: 'Coursera', url: 'https://www.coursera.org/learn/wharton-accounting' }
    ],
    companies: [
      { name: 'Goldman Sachs', url: 'https://www.goldmansachs.com/careers/' },
      { name: 'JP Morgan', url: 'https://careers.jpmorgan.com/' },
      { name: 'Deloitte', url: 'https://apply.deloitte.com/' }
    ]
  }
  ,
  'devops-engineer': {
    id: 'devops-engineer',
    title: 'DevOps Engineer',
    summary: 'Build CI/CD pipelines and automate infrastructure for reliable releases.',
    category: 'Technology',
    skills: ['CI/CD', 'Kubernetes', 'Scripting'],
    courses: [
      { name: 'Docker & Kubernetes', provider: 'Udemy', url: 'https://www.udemy.com/topic/kubernetes/' },
      { name: 'Google SRE', provider: 'Coursera', url: 'https://www.coursera.org/specializations/site-reliability-engineering' },
      { name: 'GitHub Actions Fundamentals', provider: 'GitHub', url: 'https://docs.github.com/actions' }
    ],
    companies: [
      { name: 'Netflix', url: 'https://jobs.netflix.com/' },
      { name: 'Shopify', url: 'https://www.shopify.com/careers' },
      { name: 'Atlassian', url: 'https://www.atlassian.com/company/careers' }
    ]
  },
  'data-engineer': {
    id: 'data-engineer',
    title: 'Data Engineer',
    summary: 'Design and maintain data pipelines and warehousing solutions.',
    category: 'Technology',
    skills: ['ETL', 'SQL', 'Big Data'],
    courses: [
      { name: 'Data Engineering on Google Cloud', provider: 'Coursera', url: 'https://www.coursera.org/professional-certificates/gcp-data-engineering' },
      { name: 'Modern Data Warehousing', provider: 'Databricks', url: 'https://www.databricks.com/' },
      { name: 'Building ETL Pipelines', provider: 'Udemy', url: 'https://www.udemy.com/topic/etl/' }
    ],
    companies: [
      { name: 'Snowflake', url: 'https://www.snowflake.com/careers/' },
      { name: 'Databricks', url: 'https://www.databricks.com/company/careers' },
      { name: 'Airbnb', url: 'https://careers.airbnb.com/' }
    ]
  },
  'ml-engineer': {
    id: 'ml-engineer',
    title: 'Machine Learning Engineer',
    summary: 'Deploy and scale machine learning models into production systems.',
    category: 'Technology',
    skills: ['Python', 'ML Ops', 'Model Deployment'],
    courses: [
      { name: 'MLOps Specialization', provider: 'Coursera', url: 'https://www.coursera.org/specializations/machine-learning-engineering-for-production-mlops' },
      { name: 'DeepLearning.AI TensorFlow Developer', provider: 'Coursera', url: 'https://www.coursera.org/professional-certificates/tensorflow-in-practice' },
      { name: 'Production ML Systems', provider: 'Google', url: 'https://developers.google.com/machine-learning/crash-course' }
    ],
    companies: [
      { name: 'Google', url: 'https://careers.google.com/' },
      { name: 'OpenAI', url: 'https://openai.com/careers' },
      { name: 'NVIDIA', url: 'https://www.nvidia.com/en-us/about-nvidia/careers/' }
    ]
  },
  // Alias for ResultsPage slug
  'machine-learning-engineer': {
    id: 'ml-engineer',
    title: 'Machine Learning Engineer',
    summary: 'Deploy and scale machine learning models into production systems.',
    category: 'Technology',
    skills: ['Python', 'ML Ops', 'Model Deployment'],
    courses: [
      { name: 'MLOps Specialization', provider: 'Coursera', url: 'https://www.coursera.org/specializations/machine-learning-engineering-for-production-mlops' },
      { name: 'DeepLearning.AI TensorFlow Developer', provider: 'Coursera', url: 'https://www.coursera.org/professional-certificates/tensorflow-in-practice' },
      { name: 'Production ML Systems', provider: 'Google', url: 'https://developers.google.com/machine-learning/crash-course' }
    ],
    companies: [
      { name: 'Google', url: 'https://careers.google.com/' },
      { name: 'OpenAI', url: 'https://openai.com/careers' },
      { name: 'NVIDIA', url: 'https://www.nvidia.com/en-us/about-nvidia/careers/' }
    ]
  },
  'qa-engineer': {
    id: 'qa-engineer',
    title: 'QA Engineer',
    summary: 'Ensure product quality with automated and manual testing strategies.',
    category: 'Technology',
    skills: ['Test Automation', 'Selenium', 'API Testing'],
    courses: [
      { name: 'Selenium WebDriver with JS', provider: 'Udemy', url: 'https://www.udemy.com/topic/selenium-webdriver/' },
      { name: 'Test Automation University', provider: 'Applitools', url: 'https://testautomationu.applitools.com/' },
      { name: 'API Testing with Postman', provider: 'Postman', url: 'https://learning.postman.com/' }
    ],
    companies: [
      { name: 'Microsoft', url: 'https://careers.microsoft.com/' },
      { name: 'Meta', url: 'https://www.metacareers.com/' },
      { name: 'Cisco', url: 'https://jobs.cisco.com/' }
    ]
  },
  'hr-manager': {
    id: 'hr-manager',
    title: 'HR Manager',
    summary: 'Oversee recruitment, employee relations, and organizational development.',
    category: 'Business',
    skills: ['Recruiting', 'Compliance', 'People Management'],
    courses: [
      { name: 'SHRM Essentials', provider: 'SHRM', url: 'https://store.shrm.org/' },
      { name: 'People Analytics', provider: 'Coursera', url: 'https://www.coursera.org/specializations/wharton-people-analytics' },
      { name: 'HR Management', provider: 'edX', url: 'https://www.edx.org/' }
    ],
    companies: [
      { name: 'Salesforce', url: 'https://www.salesforce.com/company/careers/' },
      { name: 'Adobe', url: 'https://www.adobe.com/careers.html' },
      { name: 'Google', url: 'https://careers.google.com/' }
    ]
  },
  'sales-manager': {
    id: 'sales-manager',
    title: 'Sales Manager',
    summary: 'Lead sales teams to achieve revenue targets and expand market share.',
    category: 'Business',
    skills: ['Leadership', 'CRM', 'Negotiation'],
    courses: [
      { name: 'Sales Training: Practical Sales Techniques', provider: 'Udemy', url: 'https://www.udemy.com/topic/sales-skills/' },
      { name: 'MedDPICC Fundamentals', provider: 'Force Management', url: 'https://forcemanagement.com/' },
      { name: 'HubSpot Sales Software', provider: 'HubSpot Academy', url: 'https://academy.hubspot.com/' }
    ],
    companies: [
      { name: 'HubSpot', url: 'https://www.hubspot.com/careers' },
      { name: 'Zoom', url: 'https://explore.zoom.us/en/careers/' },
      { name: 'Salesforce', url: 'https://www.salesforce.com/company/careers/' }
    ]
  },
  'graphic-designer': {
    id: 'graphic-designer',
    title: 'Graphic Designer',
    summary: 'Create visuals for branding, marketing, and digital content.',
    category: 'Design',
    skills: ['Illustration', 'Typography', 'Adobe Suite'],
    courses: [
      { name: 'Graphic Design Specialization', provider: 'Coursera', url: 'https://www.coursera.org/specializations/graphic-design' },
      { name: 'Photoshop Essentials', provider: 'Udemy', url: 'https://www.udemy.com/topic/photoshop/' },
      { name: 'Brand Identity Design', provider: 'Domestika', url: 'https://www.domestika.org/' }
    ],
    companies: [
      { name: 'Canva', url: 'https://www.canva.com/careers/' },
      { name: 'Adobe', url: 'https://www.adobe.com/careers.html' },
      { name: 'Fiverr/Upwork', url: 'https://www.upwork.com/' }
    ]
  },
  'business-analyst': {
    id: 'business-analyst',
    title: 'Business Analyst',
    summary: 'Translate business needs into actionable technical requirements.',
    category: 'Business',
    skills: ['Requirements', 'Process Mapping', 'SQL'],
    courses: [
      { name: 'Business Analysis Fundamentals', provider: 'Udemy', url: 'https://www.udemy.com/topic/business-analysis/' },
      { name: 'Agile BA', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'SQL for Data Analysis', provider: 'Mode', url: 'https://mode.com/sql-tutorial/' }
    ],
    companies: [
      { name: 'Deloitte', url: 'https://apply.deloitte.com/' },
      { name: 'Accenture', url: 'https://www.accenture.com/us-en/careers' },
      { name: 'PwC', url: 'https://www.pwc.com/careers' }
    ]
  },
  'electrical-engineer': {
    id: 'electrical-engineer',
    title: 'Electrical Engineer',
    summary: 'Design and test electrical systems and components.',
    category: 'Engineering',
    skills: ['Circuit Design', 'MATLAB', 'Embedded Systems'],
    courses: [
      { name: 'Power Electronics', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Embedded Systems', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Signal Processing', provider: 'Coursera', url: 'https://www.coursera.org/' }
    ],
    companies: [
      { name: 'Siemens', url: 'https://jobs.siemens.com/' },
      { name: 'Bosch', url: 'https://www.bosch.com/careers/' },
      { name: 'General Electric', url: 'https://jobs.gecareers.com/' }
    ]
  },
  'pharmacist': {
    id: 'pharmacist',
    title: 'Pharmacist',
    summary: 'Dispense medications and advise on safe, effective usage.',
    category: 'Healthcare',
    skills: ['Pharmacology', 'Patient Counseling', 'Regulatory Compliance'],
    courses: [
      { name: 'Clinical Pharmacology', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Medication Safety', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Pharmacy Practice', provider: 'Coursera', url: 'https://www.coursera.org/' }
    ],
    companies: [
      { name: 'CVS Health', url: 'https://jobs.cvshealth.com/' },
      { name: 'Walgreens', url: 'https://jobs.walgreens.com/' },
      { name: 'Kaiser Permanente', url: 'https://www.kaiserpermanentejobs.org/' }
    ]
  },
  // Missing careers from backend database
  'software-developer': {
    id: 'software-engineer',
    title: 'Software Developer',
    summary: 'Design and develop software applications and systems.',
    category: 'Technology',
    skills: ['Programming', 'Problem Solving', 'Teamwork'],
    courses: [
      { name: 'CS50x: Computer Science', provider: 'edX', url: 'https://www.edx.org/cs50' },
      { name: 'Full Stack Web Development', provider: 'freeCodeCamp', url: 'https://www.freecodecamp.org/' },
      { name: 'The Odin Project', provider: 'The Odin Project', url: 'https://www.theodinproject.com/' }
    ],
    companies: [
      { name: 'Microsoft', url: 'https://careers.microsoft.com/' },
      { name: 'Google', url: 'https://careers.google.com/' },
      { name: 'GitHub', url: 'https://github.com/careers' }
    ]
  },
  'ux-ui-designer': {
    id: 'ui-ux-designer',
    title: 'UX/UI Designer',
    summary: 'Create intuitive and visually appealing user interfaces for digital products, focusing on user experience and design principles.',
    category: 'Design',
    skills: ['Wireframing', 'Prototyping', 'User Research', 'Figma'],
    courses: [
      { name: 'Google UX Design Professional Certificate', provider: 'Coursera', url: 'https://www.coursera.org/professional-certificates/google-ux-design' },
      { name: 'User Experience Design Essentials', provider: 'Udemy', url: 'https://www.udemy.com/course/ui-ux-web-design-using-adobe-xd/' },
      { name: 'Figma for UI/UX Design', provider: 'Coursera', url: 'https://www.coursera.org/' }
    ],
    companies: [
      { name: 'Adobe', url: 'https://www.adobe.com/careers.html' },
      { name: 'Figma', url: 'https://www.figma.com/careers/' },
      { name: 'InVision', url: 'https://www.invisionapp.com/careers' }
    ]
  },
  'physician-assistant': {
    id: 'physician-assistant',
    title: 'Physician Assistant',
    summary: 'Practice medicine under the supervision of physicians, providing diagnostic and therapeutic care.',
    category: 'Healthcare',
    skills: ['Diagnosis', 'Patient Care', 'Medical Knowledge'],
    courses: [
      { name: 'PA Program Prerequisites', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Medical Terminology', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Clinical Medicine Review', provider: 'Udemy', url: 'https://www.udemy.com/' }
    ],
    companies: [
      { name: 'Mayo Clinic', url: 'https://jobs.mayoclinic.org/' },
      { name: 'Cleveland Clinic', url: 'https://jobs.clevelandclinic.org/' },
      { name: 'Kaiser Permanente', url: 'https://www.kaiserpermanentejobs.org/' }
    ]
  },
  'physical-therapist': {
    id: 'physical-therapist',
    title: 'Physical Therapist',
    summary: 'Help patients recover from injuries and improve mobility through therapeutic exercises and treatments.',
    category: 'Healthcare',
    skills: ['Anatomy', 'Therapeutic Exercise', 'Patient Assessment'],
    courses: [
      { name: 'Introduction to Physical Therapy', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Human Anatomy & Physiology', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Exercise Science Fundamentals', provider: 'Udemy', url: 'https://www.udemy.com/' }
    ],
    companies: [
      { name: 'ATI Physical Therapy', url: 'https://www.atipt.com/careers' },
      { name: 'Select Medical', url: 'https://www.selectmedical.com/careers' },
      { name: 'Kindred Healthcare', url: 'https://www.kindredhealthcare.com/careers' }
    ]
  },
  'medical-laboratory-technician': {
    id: 'medical-laboratory-technician',
    title: 'Medical Laboratory Technician',
    summary: 'Perform tests and analyze samples to help diagnose and treat diseases.',
    category: 'Healthcare',
    skills: ['Lab Procedures', 'Data Analysis', 'Quality Control'],
    courses: [
      { name: 'Medical Laboratory Technology', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Clinical Laboratory Science', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Lab Safety and Quality Assurance', provider: 'Udemy', url: 'https://www.udemy.com/' }
    ],
    companies: [
      { name: 'Labcorp', url: 'https://careers.labcorp.com/' },
      { name: 'Quest Diagnostics', url: 'https://careers.questdiagnostics.com/' },
      { name: 'Mayo Clinic', url: 'https://jobs.mayoclinic.org/' }
    ]
  },
  'occupational-therapist': {
    id: 'occupational-therapist',
    title: 'Occupational Therapist',
    summary: 'Help patients develop skills for daily living and work through therapeutic interventions.',
    category: 'Healthcare',
    skills: ['Rehabilitation', 'Patient Assessment', 'Therapy Planning'],
    courses: [
      { name: 'Occupational Therapy Fundamentals', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Pediatric Occupational Therapy', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Assistive Technology', provider: 'Udemy', url: 'https://www.udemy.com/' }
    ],
    companies: [
      { name: 'Select Medical', url: 'https://www.selectmedical.com/careers' },
      { name: 'Kindred Healthcare', url: 'https://www.kindredhealthcare.com/careers' },
      { name: 'Encompass Health', url: 'https://www.encompasshealth.com/careers' }
    ]
  },
  'teacher': {
    id: 'teacher',
    title: 'Teacher',
    summary: 'Educate students in various subjects and grade levels, fostering learning and development.',
    category: 'Education',
    skills: ['Communication', 'Patience', 'Subject Knowledge'],
    courses: [
      { name: 'Foundations of Teaching for Learning', provider: 'Coursera', url: 'https://www.coursera.org/specializations/teaching' },
      { name: 'Teaching English as a Second Language', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Classroom Management', provider: 'Udemy', url: 'https://www.udemy.com/' }
    ],
    companies: [
      { name: 'Teach For America', url: 'https://www.teachforamerica.org/' },
      { name: 'KIPP Schools', url: 'https://www.kipp.org/careers' },
      { name: 'Success Academy', url: 'https://www.successacademies.org/careers' }
    ]
  },
  'school-counselor': {
    id: 'school-counselor',
    title: 'School Counselor',
    summary: 'Help students with academic and personal development, providing guidance and support.',
    category: 'Education',
    skills: ['Counseling', 'Communication', 'Problem Solving'],
    courses: [
      { name: 'School Counseling Specialization', provider: 'Coursera', url: 'https://www.coursera.org/' },
      { name: 'Positive Psychology', provider: 'edX', url: 'https://www.edx.org/' },
      { name: 'Crisis Intervention Training', provider: 'Udemy', url: 'https://www.udemy.com/' }
    ],
    companies: [
      { name: 'KIPP Schools', url: 'https://www.kipp.org/careers' },
      { name: 'Achievement First', url: 'https://www.achievementfirst.org/careers' },
      { name: 'Uncommon Schools', url: 'https://www.uncommonschools.org/careers' }
    ]
  }
};

// Helper function to normalize slugs and handle variations
function normalizeSlug(slug: string): string {
  return slug
    .toLowerCase()
    .replace(/[\/_]/g, '-')  // Replace forward slashes and underscores with hyphens
    .replace(/[^a-z0-9-]/g, '')  // Remove special characters
    .replace(/-+/g, '-')  // Replace multiple hyphens with single
    .replace(/^-|-$/g, '');  // Remove leading/trailing hyphens
}

// Create a lookup map with normalized slugs
const CAREER_LOOKUP: Record<string, string> = {};
Object.keys(CAREER_DATA).forEach(key => {
  const normalized = normalizeSlug(key);
  CAREER_LOOKUP[normalized] = key;
  // Also add the original key
  CAREER_LOOKUP[key.toLowerCase()] = key;
});

// Manual aliases for common title variations coming from Results/Backend
CAREER_LOOKUP['digital-marketing-manager'] = 'marketing-manager';
CAREER_LOOKUP['software-developer'] = CAREER_LOOKUP['software-developer'] || 'software-developer';
CAREER_LOOKUP['ux-ui-designer'] = CAREER_LOOKUP['ux-ui-designer'] || 'ux-ui-designer';
CAREER_LOOKUP['registered-nurse'] = CAREER_LOOKUP['registered-nurse'] || 'registered-nurse';
CAREER_LOOKUP['machine-learning-engineer'] = CAREER_LOOKUP['machine-learning-engineer'] || 'machine-learning-engineer';

const CareerDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const career = useMemo(() => {
    if (!id) return undefined;
    // Try direct lookup first
    if (CAREER_DATA[id]) return CAREER_DATA[id];
    // Try normalized lookup
    const normalized = normalizeSlug(id);
    const lookupKey = CAREER_LOOKUP[normalized];
    return lookupKey ? CAREER_DATA[lookupKey] : undefined;
  }, [id]);

  const [marketSalary, setMarketSalary] = useState<string | null>(null);
  const [salaryLoading, setSalaryLoading] = useState(false);

  useEffect(() => {
    (async () => {
      if (!career?.title) return;
      setSalaryLoading(true);
      try {
        const base = encodeURIComponent(career.title);
        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001'}/api/job-salary?title=${base}&location=India`);
        const j = await res.json();
        if (j?.success && j.salaryRangeINR) {
          setMarketSalary(j.salaryRangeINR);
        } else if (j?.success && j.salaryRange) {
          setMarketSalary(j.salaryRange);
        } else {
          setMarketSalary(null);
        }
      } catch (e) {
        setMarketSalary(null);
      } finally {
        setSalaryLoading(false);
      }
    })();
  }, [career?.title]);

  if (!career) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold mb-2">Career not found</h1>
          <p className="text-muted-foreground mb-6">We couldn't find details for this career.</p>
          <Button variant="outline" onClick={() => navigate('/careers')}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Careers
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="hero-background py-12 md:py-16">
      <div className="container mx-auto px-4">
        <Button variant="ghost" onClick={() => navigate('/careers')} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Careers
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="assessment-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-3xl">{career.title}</CardTitle>
                  <Badge variant="secondary">{career.category}</Badge>
                </div>
                <CardDescription className="text-base">{career.summary}</CardDescription>
                {/* Present market salary (fetched live) */}
                <div className="mt-3">
                  <div className="text-sm font-medium">Present market salary</div>
                  <div className="text-muted-foreground">
                    {salaryLoading ? (
                      <span>Loading...</span>
                    ) : marketSalary ? (
                      <span>{marketSalary}</span>
                    ) : (
                      <span>Not available</span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {career.skills.map((s) => (
                    <Badge key={s} className="bg-primary/10 text-primary border-primary/20">{s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="assessment-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BookOpenText className="h-5 w-5 text-primary" />
                  <CardTitle>Recommended Courses</CardTitle>
                </div>
                <CardDescription>Learn key skills to succeed in {career.title}.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {career.courses.map((c) => (
                    <div key={c.name} className="glass-panel p-4 rounded-lg flex items-center justify-between">
                      <div>
                        <div className="font-medium">{c.name}</div>
                        <div className="text-sm text-muted-foreground">{c.provider}</div>
                      </div>
                      <Button variant="outline" onClick={() => window.open(c.url, '_blank', 'noopener,noreferrer')}>Visit</Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="assessment-card">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <CardTitle>Top Companies</CardTitle>
                </div>
                <CardDescription>Explore companies hiring {career.title}s.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {career.companies.map((co) => (
                    <div key={co.name} className="glass-panel p-4 rounded-lg flex items-center justify-between">
                      <div className="font-medium">{co.name}</div>
                      <Button variant="outline" onClick={() => window.open(co.url, '_blank', 'noopener,noreferrer')}>Open</Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CareerDetailPage;


