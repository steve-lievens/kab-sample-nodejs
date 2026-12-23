var app = require("./app").app;

var PORT = process.env.PORT || 3000;

var server = app.listen(PORT, function() {
  console.log("INFO: Server listening on port " + PORT);
});

module.exports.server = server;
module.exports.PORT = PORT;
