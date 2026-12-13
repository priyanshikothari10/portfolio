# 🌐 Priyanshi Kothari — Cloud & DevOps Portfolio

🚀 **Live Portfolio & Deployments**
- **Production Portfolio**: [priyanshi-kothari-portfolio.netlify.app](https://priyanshi-kothari-portfolio.netlify.app)
- **Kubernetes Deployment**: [portfolio.priyanshicloud.space](http://portfolio.priyanshicloud.space)

## AWS static hosting (in progress)

I uploaded the React build to a private S3 bucket in Mumbai and deployed a Python Lambda function to log uploads of `index.html`. The next step is to confirm an automatic invocation from S3 in CloudWatch. CloudFront creation is pending AWS account verification.

The [AWS deployment guide](aws-site/README.md) includes Terraform configuration, the upload script and checks for HTTPS, private bucket access and file integrity. The [GitHub Actions workflow](.github/workflows/portfolio-check.yml) runs checks without deploying infrastructure.

---

## 👩‍💻 About Me

I’m a final-year B.Tech student in Artificial Intelligence & Data Science at Arya College of Engineering & IT, Jaipur, passionate about Cloud Computing, DevOps and Infrastructure Automation.

As a Red Hat Certified System Administrator (RHCSA), I have hands-on experience with Linux administration, AWS infrastructure, Docker, Kubernetes and CI/CD pipelines.

During my Kubernetes Administration training at GRRAS Solutions, I worked on container orchestration, application deployments, scaling and troubleshooting. Through my personal projects, I’ve also explored deployment automation, application monitoring and automated rollbacks.

My goal is to build reliable, scalable and automated infrastructure while growing as a Cloud & DevOps Engineer.

---

## ☁️ DevOps Architecture Overview

```
Internet
   │
   ▼
portfolio.priyanshicloud.space
   │
Hostinger DNS
   │
AWS EC2 Instance
   │
NGINX Ingress Controller
   │
Kubernetes Service
   │
Deployment (2 Replicas + HPA)
   │
Docker Container (React + Vite)
```

---

## 🛠 Tech Stack

### Cloud & Infrastructure
- **Cloud Provider**: AWS (EC2, RDS, S3, IAM, Security Groups)
- **Containers & Orchestration**: Docker, Docker Compose, Kubernetes (Deployments, Services, Ingress, RBAC, ConfigMaps, Secrets, PV/PVC, HPA)
- **CI/CD & Automation**: Jenkins, GitHub Actions, Ansible, Git, GitHub
- **Operating Systems & Web Servers**: Linux (RHEL 9, Ubuntu), Apache, NGINX

### Programming & Languages
- Python
- JavaScript
- C / C++
- SQL

---

## 🚀 Featured Projects

### 🔹 1. DevOps-Enabled Portfolio Deployment
Transformed a React + Vite portfolio into a containerized application managed with Kubernetes and hosted on AWS EC2 with NGINX Ingress, ConfigMaps, Secrets, replica management, and Horizontal Pod Autoscaling (HPA).
- **Repository**: [github.com/priyanshikothari10/portfolio](https://github.com/priyanshikothari10/portfolio)

---

### 🔹 2. LAMP Stack Deployment on AWS
Deployed a LAMP stack on AWS using EC2, RDS (MySQL), S3, IAM, and Security Groups, automated with Ansible playbooks.
- **Repository**: [github.com/priyanshikothari10/LAMP-stack-project](https://github.com/priyanshikothari10/LAMP-stack-project)

---

### 🔹 3. Docker Voting App
Multi-container voting application deployed on AWS EC2 using Docker Compose across Redis message queues, PostgreSQL databases, worker processes, and voting UIs.
- **Repository**: [github.com/priyanshikothari10/docker-voting-app](https://github.com/priyanshikothari10/docker-voting-app)

---

### 🔹 4. WordPress on Kubernetes
Containerized WordPress architecture running on Kubernetes with persistent volume claims (PV/PVC), MySQL database pods, Secrets management, and zero-downtime rolling updates.
- **Repository**: [github.com/priyanshikothari10/Containerized-WordPress-Application-on-Kubernetes](https://github.com/priyanshikothari10/Containerized-WordPress-Application-on-Kubernetes)

---

## ✨ Interactive Features & Portfolio Tools

- **Interactive Architecture Flow**: Step-by-step visual topology for all 4 primary projects.
- **Containerized Rollout Workflow**: Live deploy history and pipeline simulator.
- **Declarative Resume (`resume.yaml`)**: Developer-oriented YAML view with direct PDF resume download option.
- **Live Status Indicator**: Operational status badge showing cluster & deployment metrics.

---

## 🏆 Certifications

- **RHCSA** — Red Hat Certified System Administrator (RHEL 9)
- **Oracle Fusion Cloud** — Oracle Cloud Infrastructure Certification
- **Docker Specialist** — KodeKloud: Docker for the Absolute Beginner
- **MongoDB GenAI** — GenAI & Modern Database Fundamentals

---

## 📫 Connect With Me

- 💼 **LinkedIn**: [linkedin.com/in/priyanshi-kothari-93975932a/](https://www.linkedin.com/in/priyanshi-kothari-93975932a/)
- 💻 **GitHub**: [github.com/priyanshikothari10](https://github.com/priyanshikothari10)
- ✉️ **Email**: `priyanshi.pro10@gmail.com`
