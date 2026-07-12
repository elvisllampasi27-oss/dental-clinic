pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    environment {
        SONAR_SCANNER_HOME = tool 'SonarScanner'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Backend Dependencies') {
            steps {
                dir('backend') {
                    sh 'npm install'
                }
            }
        }

        stage('Install Frontend Dependencies') {
            steps {
                dir('frontend') {
                    sh 'npm install -g npm@latest'
                    sh 'rm -rf node_modules package-lock.json'
                    sh 'npm cache clean --force'
                    sh 'npm install'
                }
            }
        }

        stage('Lint Frontend') {
            steps {
                dir('frontend') {
                    sh 'npm run lint || true'
                }
            }
        }

        stage('SonarQube Analysis - Backend') {
            steps {
                dir('backend') {
                    withSonarQubeEnv('MySonarQubeServer') {
                        sh """
                          export NODE_OPTIONS=--dns-result-order=ipv4first
                          NODE_PATH=\$(which node)
                          ${SONAR_SCANNER_HOME}/bin/sonar-scanner \
                            -Dsonar.projectKey=dental-clinic-backend \
                            -Dsonar.sources=src \
                            -Dsonar.exclusions=node_modules/** \
                            -Dsonar.nodejs.executable=\$NODE_PATH \
                            -Dsonar.javascript.file.suffixes=.none \
                            -Dsonar.typescript.file.suffixes=.none
                        """
                    }
                }
            }
        }

        stage('SonarQube Analysis - Frontend') {
            steps {
                dir('frontend') {
                    withCredentials([string(credentialsId: 'sonar-token-frontend', variable: 'SONAR_TOKEN_FE')]) {
                        sh """
                          export NODE_OPTIONS=--dns-result-order=ipv4first
                          NODE_PATH=\$(which node)
                          ${SONAR_SCANNER_HOME}/bin/sonar-scanner \
                            -Dsonar.projectKey=dental-clinic-frontend \
                            -Dsonar.sources=src \
                            -Dsonar.exclusions=node_modules/**,dist/** \
                            -Dsonar.host.url=http://sonarqube:9000 \
                            -Dsonar.login=\$SONAR_TOKEN_FE \
                            -Dsonar.nodejs.executable=\$NODE_PATH \
                            -Dsonar.javascript.file.suffixes=.none \
                            -Dsonar.typescript.file.suffixes=.none
                        """
                    }
                }
            }
        }

        stage('Build Frontend') {
            steps {
                dir('frontend') {
                    sh 'npm run build'
                }
            }
        }
    }

    post {
        always {
            echo 'Pipeline finalizado - revisar resultados en SonarQube'
        }
        failure {
            echo 'El pipeline fallo - revisar logs de la etapa correspondiente'
        }
    }
}