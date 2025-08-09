FROM python:3.11-slim

WORKDIR /app

# Install system dependencies and security scanners
RUN apt-get update && apt-get install -y \
    gcc \
    git \
    curl \
    wget \
    unzip \
    nodejs \
    npm \
    jq \
    && rm -rf /var/lib/apt/lists/*

# Install Python security tools
RUN pip install --no-cache-dir \
    semgrep \
    bandit \
    safety

# Install Node.js security tools
RUN npm install -g eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin

# Install Gitleaks
RUN wget -O gitleaks.tar.gz https://github.com/gitleaks/gitleaks/releases/download/v8.18.0/gitleaks_8.18.0_linux_x64.tar.gz \
    && tar -xzf gitleaks.tar.gz \
    && mv gitleaks /usr/local/bin/ \
    && rm gitleaks.tar.gz

# Install Trivy
RUN wget -O trivy.deb https://github.com/aquasecurity/trivy/releases/download/v0.48.0/trivy_0.48.0_Linux-64bit.deb \
    && dpkg -i trivy.deb \
    && rm trivy.deb

# Install Hadolint
RUN wget -O /usr/local/bin/hadolint https://github.com/hadolint/hadolint/releases/download/v2.12.0/hadolint-Linux-x86_64 \
    && chmod +x /usr/local/bin/hadolint

# Install Checkov
RUN pip install --no-cache-dir checkov

# Install OSV-Scanner
RUN wget -O osv-scanner https://github.com/google/osv-scanner/releases/download/v1.4.3/osv-scanner_1.4.3_linux_amd64 \
    && chmod +x osv-scanner \
    && mv osv-scanner /usr/local/bin/

# Create non-root user
RUN useradd --create-home --shell /bin/bash scanner \
    && chown -R scanner:scanner /app
USER scanner

# Default command
CMD ["/bin/bash"]
