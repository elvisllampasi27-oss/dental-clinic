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
                          ${SONAR_SCANNER_HOME}/bin/sonar-scanner \
                            -Dsonar.projectKey=dental-clinic-backend \
                            -Dsonar.sources=src \
                            -Dsonar.exclusions=node_modules/**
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
                          ${SONAR_SCANNER_HOME}/bin/sonar-scanner \
                            -Dsonar.projectKey=dental-clinic-frontend \
                            -Dsonar.sources=src \
                            -Dsonar.exclusions=node_modules/**,dist/** \
                            -Dsonar.host.url=http://sonarqube:9000 \
                            -Dsonar.login=${SONAR_TOKEN_FE}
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
            echo 'El pipeline falló - revisar logs de la etapa correspondiente'
        }
    }
}