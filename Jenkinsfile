pipeline {
  agent any

  environment {
    FRONTEND_IMAGE = 'blood-donor-finder-frontend:local'
    BACKEND_IMAGE  = 'blood-donor-finder-backend:local'
    K8S_NODES      = 'desktop-worker desktop-worker2 desktop-worker3'
    SLACK_WEBHOOK  = credentials('slack-webhook-url')
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Build Docker Images') {
      steps {
        bat """
          docker build -t %FRONTEND_IMAGE% .\\frontend
          docker build -t %BACKEND_IMAGE% .\\backend
          docker save -o bdf-fe.tar %FRONTEND_IMAGE%
          docker save -o bdf-be.tar %BACKEND_IMAGE%
        """
      }
    }

    stage('Import Images to K8s Nodes') {
      steps {
        bat """
          for %%n in (%K8S_NODES%) do (
            docker exec -i %%n ctr -n k8s.io images import - < bdf-fe.tar || exit /b 1
            docker exec -i %%n ctr -n k8s.io images import - < bdf-be.tar || exit /b 1
          )
          del bdf-fe.tar bdf-be.tar
        """
      }
    }

    stage('Deploy to Kubernetes') {
      steps {
        bat """
          kubectl apply -f k8s\\frontend.yaml
          kubectl apply -f k8s\\backend.yaml
          kubectl rollout restart deployment/blood-donor-finder-frontend deployment/blood-donor-finder-backend
          kubectl rollout status deployment/blood-donor-finder-frontend --timeout=120s
          kubectl rollout status deployment/blood-donor-finder-backend --timeout=120s
          kubectl get pods,svc
        """
      }
    }
  }

  post {
    always {
      bat "if exist bdf-fe.tar del bdf-fe.tar & if exist bdf-be.tar del bdf-be.tar"
    }
    success {
      powershell '''
        $msg = "SUCCESS: $env:JOB_NAME #$env:BUILD_NUMBER ($env:BUILD_URL)"
        $payload = @{ text = $msg } | ConvertTo-Json -Compress
        Invoke-RestMethod -Uri $env:SLACK_WEBHOOK -Method Post -ContentType 'application/json' -Body $payload
      '''
    }
    failure {
      powershell '''
        $msg = "FAILED: $env:JOB_NAME #$env:BUILD_NUMBER ($env:BUILD_URL)"
        $payload = @{ text = $msg } | ConvertTo-Json -Compress
        Invoke-RestMethod -Uri $env:SLACK_WEBHOOK -Method Post -ContentType 'application/json' -Body $payload
      '''
    }
  }
}
