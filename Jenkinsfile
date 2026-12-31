pipeline {
    agent any

    options {
        timestamps()
        skipDefaultCheckout(true)
    }

    environment {
        FRONTEND_IMAGE = 'blood-donor-finder-frontend:local'
        BACKEND_IMAGE  = 'blood-donor-finder-backend:local'
    }

    stages {

        // ==========================================
        // 1. CHECKOUT SOURCE CODE
        // ==========================================
        stage('Checkout') {
            steps {
                echo 'Checking out Blood Donor Finder source code...'

                checkout scm

                echo 'Source code checkout completed.'
            }
        }

        // ==========================================
        // 2. BUILD DOCKER IMAGES
        // ==========================================
        stage('Build Docker Images') {
            steps {
                echo 'Building frontend Docker image...'

                bat '''
                    docker build -t %FRONTEND_IMAGE% .\\frontend
                '''

                echo 'Building backend Docker image...'

                bat '''
                    docker build -t %BACKEND_IMAGE% .\\backend
                '''

                echo 'Both Docker images built successfully.'
            }
        }

        // ==========================================
        // 3. TEST KUBERNETES CONNECTION
        // ==========================================
        stage('Test Kubernetes Connection') {
            steps {
                echo 'Testing Kubernetes connection...'

                withCredentials([
                    file(
                        credentialsId: 'kubernetes-config',
                        variable: 'KUBECONFIG'
                    )
                ]) {
                    bat '''
                        @echo off

                        echo =====================================
                        echo TESTING KUBERNETES CONNECTION
                        echo =====================================

                        echo.
                        echo Checking Kubernetes context...

                        kubectl config current-context

                        if errorlevel 1 exit /b 1

                        echo.
                        echo Checking Kubernetes cluster...

                        kubectl cluster-info

                        if errorlevel 1 exit /b 1

                        echo.
                        echo Checking Kubernetes nodes...

                        kubectl get nodes

                        if errorlevel 1 exit /b 1

                        echo.
                        echo Checking Kubernetes pods...

                        kubectl get pods -A

                        if errorlevel 1 exit /b 1

                        echo.
                        echo KUBERNETES CONNECTION SUCCESSFUL
                    '''
                }
            }
        }

        // ==========================================
        // 4. DEPLOY TO KUBERNETES
        // ==========================================
        stage('Deploy to Kubernetes') {
            steps {
                echo 'Deploying Blood Donor Finder to Kubernetes...'

                withCredentials([
                    file(
                        credentialsId: 'kubernetes-config',
                        variable: 'KUBECONFIG'
                    )
                ]) {
                    bat '''
                        @echo off

                        echo =====================================
                        echo DEPLOYING FRONTEND
                        echo =====================================

                        kubectl apply -f k8s\\frontend.yaml

                        if errorlevel 1 exit /b 1

                        echo.
                        echo =====================================
                        echo DEPLOYING BACKEND
                        echo =====================================

                        kubectl apply -f k8s\\backend.yaml

                        if errorlevel 1 exit /b 1

                        echo.
                        echo =====================================
                        echo RESTARTING DEPLOYMENTS
                        echo =====================================

                        kubectl rollout restart deployment/blood-donor-finder-frontend

                        if errorlevel 1 exit /b 1

                        kubectl rollout restart deployment/blood-donor-finder-backend

                        if errorlevel 1 exit /b 1

                        echo.
                        echo =====================================
                        echo CHECKING FRONTEND ROLLOUT
                        echo =====================================

                        kubectl rollout status deployment/blood-donor-finder-frontend --timeout=120s

                        if errorlevel 1 exit /b 1

                        echo.
                        echo =====================================
                        echo CHECKING BACKEND ROLLOUT
                        echo =====================================

                        kubectl rollout status deployment/blood-donor-finder-backend --timeout=120s

                        if errorlevel 1 exit /b 1

                        echo.
                        echo =====================================
                        echo DEPLOYMENT DETAILS
                        echo =====================================

                        kubectl get pods,svc

                        if errorlevel 1 exit /b 1

                        echo.
                        echo KUBERNETES DEPLOYMENT SUCCESSFUL
                    '''
                }
            }
        }
    }

    // ==========================================
    // 5. POST BUILD ACTIONS
    // ==========================================
    post {

        success {

            withCredentials([string(credentialsId: 'slack-webhook-url', variable: 'SLACK_WEBHOOK')]) {
                powershell '''
                    $msg = "SUCCESS: $env:JOB_NAME #$env:BUILD_NUMBER"
                    $body = @{ text = $msg } | ConvertTo-Json -Compress
                    Invoke-RestMethod -Uri $env:SLACK_WEBHOOK -Method Post -ContentType 'application/json' -Body $body
                '''
            }
            echo '''
            ==========================================
            BLOOD DONOR FINDER PIPELINE SUCCESSFUL
            ==========================================
            Docker images built successfully.
            Kubernetes deployment completed.
            ==========================================
            '''
        }

        failure {

            withCredentials([string(credentialsId: 'slack-webhook-url', variable: 'SLACK_WEBHOOK')]) {
                powershell '''
                    $msg = "FAILED: $env:JOB_NAME #$env:BUILD_NUMBER"
                    $body = @{ text = $msg } | ConvertTo-Json -Compress
                    Invoke-RestMethod -Uri $env:SLACK_WEBHOOK -Method Post -ContentType 'application/json' -Body $body
                '''
            }
            echo '''
            ==========================================
            BLOOD DONOR FINDER PIPELINE FAILED
            ==========================================
            Please check the Jenkins console output.
            ==========================================
            '''
        }

        always {
            echo 'Pipeline execution completed.'
        }
    }
}