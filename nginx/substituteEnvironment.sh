#!/bin/bash

echo $environment

cp /var/www/assets/environment.$environment.js /var/www/assets/environment.js

# create a file with the version
echo "{ \"PingReponse\": { \"Version\": \"$BUILD_NUMBER\", \"Environment\": \"$environment\"}}" > /var/www/version.html
echo "{ \"PingReponse\": { \"Version\": \"$BUILD_NUMBER\", \"Environment\": \"$environment\"}}" > /var/www/version.json

# Execute all other paramters
exec "$@"

