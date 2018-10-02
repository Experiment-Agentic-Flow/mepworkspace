#!/bin/bash

# external dependencies, values set by bamboo deploy task
# ----------
# AWS specifics
REGION=$AWS_DEPLOY_REGION
ACCOUNT_NUMBER=$AWS_ACCOUNT_NUMBER

# environment specifics
ENVIRONMENT=$DEPLOY_ENVIRONMENT
ENV_SHORT=$DEPLOY_ENV_SHORT

# AWS infrastructure stack dependencies
ECS_CLUSTER=$INFRA_ECS_CLUSTER
LOG_GROUP=$INFRA_LOG_GROUP
VPC_ID=$INFRA_VPC_ID
SUBNETS=$INFRA_SUBNETS
SECURITY_GROUP=$INFRA_SECURITY_GROUP
PUBLIC_LISTENER=$INFRA_PUBLIC_LISTENER

# Platform service specifics
CORE_NAME=$PLATFORM_CORE_NAME
CONTAINER_PORT=$PLATFORM_CONTAINER_PORT
DEFAULT_TARGET_GROUP=$INFRA_TARGET_GROUP
# ----------

# task definition params
TASK_NAME=${CORE_NAME}-task
REGISTRY_NAME=${CORE_NAME}-${ENVIRONMENT}
BUILD_NUMBER=${bamboo_buildNumber}
CONTAINER_MEMORY=1024
CONTAINER_CPU=512

# service params
SERVICE_NAME=${CORE_NAME}-service
DESIRED_COUNT=1
MIN_CAPACITY=1
MAX_CAPACITY=4
TARGET_SCALE_CPU=35
TARGET_SCALE_MEM=35
PRIORITY=99
SERVICE_PATH=/NOT_USED


# create paramters for task definition
echo "[
  {
    \"ParameterKey\": \"ContainerName\",
    \"ParameterValue\": \"$REGISTRY_NAME\"
  },
  {
    \"ParameterKey\": \"BuildNumber\",
    \"ParameterValue\": \"$BUILD_NUMBER\"
  }, 
  { 
    \"ParameterKey\": \"TaskName\", 
    \"ParameterValue\": \"$TASK_NAME\" 
  }, 
  { 
    \"ParameterKey\": \"Environment\", 
    \"ParameterValue\": \"$ENV_SHORT\" 
  }, 
  { 
    \"ParameterKey\": \"ContainerPort\", 
    \"ParameterValue\": \"$CONTAINER_PORT\" 
  }, 
  { 
    \"ParameterKey\": \"ContainerMemory\", 
    \"ParameterValue\": \"$CONTAINER_MEMORY\" 
  }, 
  { 
    \"ParameterKey\": \"ContainerCpu\", 
    \"ParameterValue\": \"$CONTAINER_CPU\" 
  }, 
  { 
    \"ParameterKey\": \"LogGroup\", 
    \"ParameterValue\": \"$LOG_GROUP\" 
  }
]" > task-def-params.json
echo "create task defintion params complete"


# call cloud formation to create task
STACK_NAME=${ENV_SHORT}-${TASK_NAME}
OUTPUT=$(aws cloudformation create-stack --stack-name $STACK_NAME --template-body file://task-definition.yml --parameters file://task-def-params.json --region ${REGION} 2>&1 )
echo "Cloud formation output:"
echo "$OUTPUT"
if [[ $OUTPUT = *"AlreadyExistsException"* ]]; then
  echo "Stack exists! updating stack: $STACK_NAME"
  OUTPUT=$(aws cloudformation update-stack --stack-name $STACK_NAME --template-body file://task-definition.yml --parameters file://task-def-params.json --region ${REGION} 2>&1 )
  echo "Cloud formation output:"
  echo "$OUTPUT"
else
  echo "New stack created: $STACK_NAME"
fi


# wait for task to finish
sleep 60
# grab the ARN for the task just created for the service
TASK_DEFINITION=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region ${REGION} | egrep -o "arn:aws:ecs.*task-definition.*[0-9]")
echo "Stack info for $STACK_NAME: $TASK_DEFINITION"


# create paramter file for service creation
echo "[
  {
    \"ParameterKey\": \"ECSCluster\",
    \"ParameterValue\": \"$ECS_CLUSTER\"
  },
  {
    \"ParameterKey\": \"ServiceName\",
    \"ParameterValue\": \"$SERVICE_NAME\"
  },
  {
    \"ParameterKey\": \"TaskDefinition\",
    \"ParameterValue\": \"$TASK_DEFINITION\"
  }, 
  { 
    \"ParameterKey\": \"ContainerName\", 
    \"ParameterValue\": \"$REGISTRY_NAME\" 
  },
  {
    \"ParameterKey\": \"ContainerPort\",
    \"ParameterValue\": \"$CONTAINER_PORT\"
  }, 
  { 
    \"ParameterKey\": \"DesiredCount\", 
    \"ParameterValue\": \"$DESIRED_COUNT\" 
  }, 
  { 
    \"ParameterKey\": \"MinCapacity\", 
    \"ParameterValue\": \"$MIN_CAPACITY\" 
  }, 
  { 
    \"ParameterKey\": \"MaxCapacity\", 
    \"ParameterValue\": \"$MAX_CAPACITY\" 
  }, 
  { 
    \"ParameterKey\": \"TargetScaleCPU\", 
    \"ParameterValue\": \"$TARGET_SCALE_CPU\" 
  }, 
  { 
    \"ParameterKey\": \"TargetScaleMem\", 
    \"ParameterValue\": \"$TARGET_SCALE_MEM\" 
  }, 
  { 
    \"ParameterKey\": \"SecurityGroup\", 
    \"ParameterValue\": \"$SECURITY_GROUP\" 
  }, 
  { 
    \"ParameterKey\": \"VPCId\", 
    \"ParameterValue\": \"$VPC_ID\" 
  }, 
  { 
    \"ParameterKey\": \"Subnets\", 
    \"ParameterValue\": \"$SUBNETS\" 
  }, 
  { 
    \"ParameterKey\": \"Priority\", 
    \"ParameterValue\": \"$PRIORITY\" 
  }, 
  { 
    \"ParameterKey\": \"Path\", 
    \"ParameterValue\": \"$SERVICE_PATH\" 
  }, 
  { 
    \"ParameterKey\": \"PublicListener\", 
    \"ParameterValue\": \"$PUBLIC_LISTENER\" 
  }, 
  { 
    \"ParameterKey\": \"ExistingTargetGroup\", 
    \"ParameterValue\": \"$DEFAULT_TARGET_GROUP\" 
  }, 
  { 
    \"ParameterKey\": \"Environment\", 
    \"ParameterValue\": \"$ENV_SHORT\" 
  }
]" > service-def-params.json
echo "create service params complete"


# call cloud formation to create service
STACK_NAME=${ENV_SHORT}-${SERVICE_NAME}
OUTPUT=$(aws cloudformation create-stack --stack-name $STACK_NAME --template-body file://service.yml --parameters file://service-def-params.json --region ${REGION} 2>&1 )
echo "Cloud formation output:"
echo "$OUTPUT"
if [[ $OUTPUT = *"AlreadyExistsException"* ]]; then
  echo "Stack exists! updating stack: $STACK_NAME"
  OUTPUT=$(aws cloudformation update-stack --stack-name $STACK_NAME --template-body file://service.yml --parameters file://service-def-params.json --region ${REGION} 2>&1 )
  echo "Cloud formation output:"
  echo "$OUTPUT"
else
  echo "New stack created: $STACK_NAME"
fi

echo "And we are done!!!"
