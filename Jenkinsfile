pipeline {
    agent any

    tools {
        nodejs 'NodeJS-20'
    }

    environment {
        SONAR_SCANNER_HOME = tool 'SonarScanner'
    }

    stage('SonarQube Analysis - Frontend') {
        steps {
            dir('frontend') {
                withCredentials([string(credentialsId: 'sonar-token-frontend', variable: 'SONAR_TOKEN_FE')]) {
                    sh """
                    NODE_PATH=\$(which node)
                    ${SONAR_SCANNER_HOME}/bin/sonar-scanner \
                        -Dsonar.projectKey=dental-clinic-frontend \
                        -Dsonar.sources=src \
                        -Dsonar.exclusions=node_modules/**,dist/** \
                        -Dsonar.host.url=http://sonarqube:9000 \
                        -Dsonar.login=\$SONAR_TOKEN_FE \
                        -Dsonar.nodejs.executable=\$NODE_PATH
                    """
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