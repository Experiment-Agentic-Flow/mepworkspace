#!/bin/bash

REGION=us-west-2
ACCOUNT_NUMBER=175410366012
DOCKER_NAME=platform-hcui-${bamboo_repository_git_branch}
DOCKER_REGISTRY=$ACCOUNT_NUMBER.dkr.ecr.$REGION.amazonaws.com
BUILD_NUMBER=${bamboo_buildNumber}

echo "REGION=$REGION"
echo "ACCOUNT_NUMBER=$ACCOUNT_NUMBER"
echo "DOCKER_NAME=$DOCKER_NAME"
echo "DOCKER_REGISTRY=$DOCKER_REGISTRY"
echo "BUILD_NUMBER=$BUILD_NUMBER"

echo "check if repository $DOCKER_NAME exists"
REPO_EXISTS=$(aws ecr describe-repositories --region $REGION | egrep $DOCKER_NAME)
if [ -z "$REPO_EXISTS" ]; then
	echo "create repository $DOCKER_NAME"
	aws ecr create-repository --repository-name $DOCKER_NAME --region $REGION
fi

echo "REGION=$REGION"
echo "ACCOUNT_NUMBER=$ACCOUNT_NUMBER"
echo "DOCKER_NAME=$DOCKER_NAME"
echo "DOCKER_REGISTRY=$DOCKER_REGISTRY"
echo "BUILD_NUMBER=$BUILD_NUMBER"


### clean up angular dependencies
rm -rf node_modules
rm -rf dest

echo "restoring npm"
npm install

### build angular
# npm run ng -- test --browers PhantomJs --watch false
npm run ng -- build hcui --output-path dest/hcui/dev --configuration dev --build-optimizer=false
npm run ng -- build hcui --output-path dest/hcui/stg --configuration stg --build-optimizer=false
npm run ng -- build hcui --output-path dest/hcui/prod --configuration prod 

### clean up docker images
IMAGES=$(docker ps -aq)
if [ ! -z "$IMAGES" ]; then
    docker rm $IMAGES
fi

docker images --no-trunc | grep $DOCKER_NAME | awk '{ print $3 }' | xargs -r docker rmi -f

# where am i?
echo $(pwd)
echo "build docker image"
docker build -t $DOCKER_NAME -f ./apps/hcui/dockerfile .

# grab exit code from docker build
if [ $? -eq 0 ]
then
  echo "Successfully build container: $DOCKER_NAME"
else
  echo "ERROR! with build container" >&2
  exit 1
fi


echo "docker login"
login="$(aws ecr get-login --no-include-email --region $REGION | sed -r 's/-e none//g' | sed 's|https://||')"
$login

echo "docker tag"
docker tag $DOCKER_NAME:latest $DOCKER_REGISTRY/$DOCKER_NAME:$BUILD_NUMBER

echo "docker push"
docker push $DOCKER_REGISTRY/$DOCKER_NAME:$BUILD_NUMBER

# grab exit code from docker push
if [ $? -eq 0 ]
then
  echo "Successfully pushed container to ECR"
else
  echo "ERROR! with container push" >&2
  exit 1
fi

echo "build complete!"
