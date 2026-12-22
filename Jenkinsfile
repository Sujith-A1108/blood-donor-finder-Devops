pipeline {
  agent any

  environment {
    FRONTEND_IMAGE = 'blood-donor-finder-frontend:local'
    BACKEND_IMAGE  = 'blood-donor-finder-backend:local'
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
